import { NextRequest, NextResponse } from 'next/server';
import { supabase, Article } from '@/lib/supabase';
import { getSession } from '@/lib/session';
import { getUserPreferences } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's category preferences
    const categoryIds = await getUserPreferences(session.userId);

    if (categoryIds.length === 0) {
      return NextResponse.json(
        { articles: [], message: 'No category preferences selected' },
        { status: 200 }
      );
    }

    // Fetch articles for user's preferred categories
    const { data, error } = await supabase
      .from('articles')
      .select()
      .in('category_id', categoryIds)
      .order('published_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch articles' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { articles: data as Article[] },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get articles error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // This endpoint is for testing purposes - in production, use the scraping job
    const body = await request.json();
    
    if (!body.title || !body.category_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('articles')
      .insert({
        title: body.title,
        description: body.description,
        content: body.content,
        category_id: body.category_id,
        author: body.author,
        source_url: body.source_url,
        image_url: body.image_url,
        published_at: body.published_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to create article' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { article: data as Article },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create article error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
