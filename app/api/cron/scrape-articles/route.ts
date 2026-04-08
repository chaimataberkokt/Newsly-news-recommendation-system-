import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * Background job that runs every 2 hours to scrape and store articles
 * This endpoint is called by Vercel Cron (configure in vercel.json)
 * 
 * In production, integrate with real news APIs like:
 * - NewsAPI (https://newsapi.org)
 * - Guardian API
 * - NYTimes API
 * - RSS feeds
 */

export async function GET(request: NextRequest) {
  // Verify the request is from Vercel Cron
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    // Get all categories
    const { data: categories, error: categoriesError } = await supabase
      .from('categories')
      .select('id, name');

    if (categoriesError) {
      console.error('Error fetching categories:', categoriesError);
      return NextResponse.json(
        { error: 'Failed to fetch categories' },
        { status: 500 }
      );
    }

    const results: any[] = [];

    // Process each category
    for (const category of categories || []) {
      try {
        // Log the scrape start
        const { data: logData } = await supabase
          .from('scrape_logs')
          .insert({
            category_id: category.id,
            status: 'pending',
          })
          .select()
          .single();

        const logId = logData?.id;

        // In production, call actual news API here
        // For now, we'll create placeholder articles
        const placeholderArticles = generatePlaceholderArticles(
          category.id,
          category.name
        );

        // Insert articles
        const { data: articlesData, error: articlesError } = await supabase
          .from('articles')
          .insert(placeholderArticles)
          .select();

        if (articlesError) {
          throw articlesError;
        }

        // Update scrape log
        if (logId) {
          await supabase
            .from('scrape_logs')
            .update({
              status: 'completed',
              articles_count: articlesData?.length || 0,
              completed_at: new Date().toISOString(),
            })
            .eq('id', logId);
        }

        results.push({
          category: category.name,
          articlesCount: articlesData?.length || 0,
          status: 'success',
        });
      } catch (error) {
        console.error(`Error scraping ${category.name}:`, error);
        results.push({
          category: category.name,
          status: 'failed',
          error: String(error),
        });
      }
    }

    return NextResponse.json(
      {
        message: 'Scraping job completed',
        results,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Scraping job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Generate placeholder articles for demo purposes
 * Replace with actual API calls in production
 */
function generatePlaceholderArticles(categoryId: number, categoryName: string) {
  const now = new Date();
  const articles = [];

  // Generate 5 placeholder articles per category
  for (let i = 1; i <= 5; i++) {
    articles.push({
      category_id: categoryId,
      title: `Latest ${categoryName} News Article #${i}`,
      description: `This is a placeholder article about ${categoryName}. In production, this would be fetched from a real news API.`,
      content: `This is the full content of the ${categoryName} article. Replace this with actual article content from your news source.`,
      author: 'Newsly Bot',
      source_url: `https://example.com/${categoryName.toLowerCase()}/${i}`,
      image_url: `https://via.placeholder.com/400x225?text=${categoryName}+Article+${i}`,
      published_at: new Date(now.getTime() - i * 60 * 60 * 1000).toISOString(),
    });
  }

  return articles;
}
