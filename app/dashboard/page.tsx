'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/dashboard/Header';
import { ArticleCard } from '@/components/dashboard/ArticleCard';
import { Article, Category } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Map<number, string>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/signin');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch categories
        const categoriesResponse = await fetch('/api/categories');
        const categoriesData = await categoriesResponse.json();
        const categoryMap = new Map<number, string>();
        categoriesData.categories.forEach((cat: Category) => {
          categoryMap.set(cat.id, cat.name);
        });
        setCategories(categoryMap);

        // Fetch articles
        const articlesResponse = await fetch('/api/articles');
        if (articlesResponse.status === 401) {
          router.push('/signin');
          return;
        }

        const articlesData = await articlesResponse.json();
        if (articlesData.articles) {
          setArticles(articlesData.articles);
        } else {
          setError(articlesData.message || 'No articles found');
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setError('Failed to load content');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user, router, authLoading]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <p className="text-muted-foreground">Loading your news feed...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground">Your News Feed</h2>
              <p className="text-muted-foreground mt-2">
                Latest articles in your preferred categories
              </p>
            </div>
            <Link href="/dashboard/preferences">
              <Button variant="outline">Edit Preferences</Button>
            </Link>
          </div>
        </div>

        {error ? (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Link href="/dashboard/preferences">
              <Button>Select Categories</Button>
            </Link>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No articles found. Update your preferences to see more content.
            </p>
            <Link href="/dashboard/preferences">
              <Button>Choose Your Interests</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                categoryName={categories.get(article.category_id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
