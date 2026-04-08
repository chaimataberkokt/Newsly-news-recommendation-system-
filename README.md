# Newsly - Personalized News Recommendation System

A full-stack news recommendation platform built with Next.js and Supabase. Users can create accounts, select their preferred news categories, and receive a personalized feed updated every 2 hours.

## Features

- **4-Step Registration**: Email → Username → Password → Category Selection
- **Secure Authentication**: JWT-based auth with bcrypt password hashing
- **Personalized Feed**: Articles curated based on user preferences
- **Category Management**: 10+ categories to choose from (Politics, Economy, Health, Sports, Technology, Science, Entertainment, Education, Environment, World)
- **Auto-Updated Content**: Background job runs every 2 hours to refresh articles
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **User Preferences**: Easy to update preferred categories anytime

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Custom JWT + Session Cookies
- **Password Hashing**: bcryptjs
- **Validation**: Zod
- **Styling**: Tailwind CSS + shadcn/ui

## Project Structure

```
newsly/
├── app/
│   ├── page.tsx                 # Home/landing page
│   ├── layout.tsx               # Root layout with auth provider
│   ├── signup/                  # Sign up flow
│   ├── signin/                  # Sign in page
│   ├── dashboard/               # User dashboard
│   │   ├── page.tsx            # Main feed
│   │   └── preferences/        # Category preferences
│   └── api/
│       ├── auth/               # Authentication endpoints
│       │   ├── signup/
│       │   ├── signin/
│       │   └── logout/
│       ├── categories/         # Get available categories
│       ├── preferences/        # User preferences CRUD
│       ├── articles/           # Get user's personalized feed
│       └── cron/
│           └── scrape-articles/ # Background job (runs every 2 hours)
├── components/
│   ├── auth/                   # Auth flow components
│   │   ├── SignupStep1.tsx
│   │   ├── SignupStep2.tsx
│   │   ├── SignupStep3.tsx
│   │   └── SignupStep4.tsx
│   └── dashboard/              # Dashboard components
│       ├── Header.tsx
│       └── ArticleCard.tsx
├── context/
│   └── AuthContext.tsx         # Global auth state
├── lib/
│   ├── auth.ts                 # Authentication utilities
│   ├── session.ts              # Session management
│   ├── supabase.ts             # Supabase client & types
│   └── validations.ts          # Zod schemas
└── scripts/
    └── 01-setup-database.sql   # Database schema
```

## Database Schema

### Tables

- **users**: User accounts and credentials
- **categories**: Available news categories
- **user_preferences**: Junction table for user-category relationships
- **articles**: News articles with category associations
- **scrape_logs**: Tracking logs for background scraping jobs

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- Supabase account

### 2. Clone and Install

```bash
git clone <repository>
cd newsly
pnpm install
```

### 3. Set Up Supabase

1. Go to [Supabase](https://supabase.com) and create a new project
2. Get your project URL and Anon Key from project settings
3. Run the SQL schema to create tables:
   - Go to Supabase SQL Editor
   - Copy and run the contents of `scripts/01-setup-database.sql`

### 4. Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
JWT_SECRET=your_super_secret_jwt_key_change_in_production
CRON_SECRET=your_cron_secret_key_here
```

### 5. Run Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000` to see the app.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Create a new project on [Vercel](https://vercel.com)
3. Connect your GitHub repository
4. Add environment variables in project settings
5. Deploy!

### Configure Background Job

The cron job is configured in `vercel.json` to run every 2 hours:

```json
{
  "crons": [
    {
      "path": "/api/cron/scrape-articles",
      "schedule": "0 */2 * * *"
    }
  ]
}
```

This requires Vercel Pro or Hobby plan with Cron enabled.

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in user
- `POST /api/auth/logout` - Sign out user

### Categories
- `GET /api/categories` - Get all available categories

### Articles
- `GET /api/articles` - Get user's personalized feed
- `POST /api/articles` - Create article (admin/testing)

### User Preferences
- `GET /api/preferences` - Get user's selected categories
- `POST /api/preferences` - Update user's category preferences

### Background Jobs
- `GET /api/cron/scrape-articles` - Scrape and store articles (Cron triggered)

## Integrating Real News APIs

Replace the `generatePlaceholderArticles` function in `/app/api/cron/scrape-articles/route.ts` with calls to:

- **NewsAPI**: https://newsapi.org
- **Guardian API**: https://open-platform.theguardian.com
- **NYTimes API**: https://developer.nytimes.com
- **RSS Feeds**: Parse RSS feeds from news sources

Example integration:

```typescript
async function fetchArticlesFromNewsAPI(category: string) {
  const response = await fetch(
    `https://newsapi.org/v2/everything?q=${category}&apiKey=${process.env.NEWS_API_KEY}`
  );
  const data = await response.json();
  return data.articles.map((article) => ({
    title: article.title,
    description: article.description,
    content: article.content,
    author: article.author,
    source_url: article.url,
    image_url: article.urlToImage,
    published_at: article.publishedAt,
  }));
}
```

## Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **JWT Tokens**: Secure session management
- **HTTP-only Cookies**: Session cookies with httpOnly flag
- **Row Level Security**: RLS policies on Supabase tables
- **Input Validation**: Zod schemas for all inputs

## Performance Optimizations

- **Background Scraping**: Articles pre-fetched every 2 hours (not on-demand)
- **Database Indexes**: Optimized queries with proper indexing
- **Lazy Loading**: Components load only when needed
- **Caching**: Browser caching for static assets

## Troubleshooting

### Database Connection Issues
- Verify Supabase credentials in `.env.local`
- Check that all environment variables are set
- Run the SQL schema again if tables are missing

### Articles Not Appearing
- Check that you've selected categories on the preferences page
- Run the cron endpoint manually: visit `/api/cron/scrape-articles`
- Check Supabase database for articles in the articles table

### Authentication Issues
- Clear browser cookies if session is invalid
- Check JWT_SECRET is set correctly
- Verify user exists in the users table

## Contributing

Feel free to open issues and pull requests!

## License

MIT
