# DailySignal.app

## Overview
A premium AI tools education platform (DailySignal.app) that constantly gives users personalized tips and recommends the best AI tools tailored to their industry, skill level, and goals. Features Y Combinator company data (2000+ tools auto-synced daily), multi-source AI news aggregation (HN, TechCrunch, The Verge, WIRED, Ars Technica + industry-specific feeds), authentication, curated tool directory, personalized scrollable feed, and automated email updates via Postmark.

## Tech Stack
- **Frontend**: React + Vite + TypeScript, Tailwind CSS, shadcn/ui components, wouter routing
- **Backend**: Express.js, Drizzle ORM, PostgreSQL
- **Auth**: Dual auth — Replit Auth (OpenID Connect) + Email/Password (bcryptjs)
- **State Management**: TanStack React Query
- **External Data**: Y Combinator API (yc-oss/api - all companies endpoint + 10 AI-related tag endpoints), Multi-source AI news (HN, TechCrunch, The Verge, WIRED, Ars Technica + industry feeds)

## Project Architecture

### Frontend Pages
- `/` - Landing page (unauthenticated) with live stats, SEO meta tags, full feature showcase (courses, prompts, tools, news, feed, newsletters), or Dashboard (authenticated)
- `/auth` - Dual login/register page: "Continue with Replit" + email/password forms
- `/dashboard` - Personalized scrollable feed + New This Week + recommended tools sidebar + HN feed (auth required)
- `/tools` - Public tool directory with search, filters, sort, pagination, sync status, category browse section, SEO meta tags
- `/tools/:slug` - Public tool detail page with tabs, YC banner, Quick Facts, SEO meta tags (title/desc/keywords per tool), CTA for non-auth users
- `/tools/category/:category` - SEO-optimized category landing pages with keyword-rich content, benefits, featured tools, CTA, internal links
- `/news` - Breaking AI News page with live multi-source feed (HN, TechCrunch, The Verge, WIRED, Ars Technica), color-coded source badges, time-ago timestamps (auth required)
- `/profile` - User profile, preferences, notification settings, bookmarked tools (auth required)
- `/newsletters` - Newsletter archive (auth required)
- `/learning` - Structured courses with lessons, quizzes, and certificates (auth required)
- `/prompts` - Public prompt library with search, category/difficulty filters, copy-to-clipboard, favorites
- `/articles` - Public SEO/LLM-optimized articles page (6 articles from beginner to advanced)
- `/articles/:slug` - Individual article detail pages with structured data, SEO meta tags
- `/admin` - Admin panel with user management, platform stats, user detail view (admin only)

### Key Components
- `client/src/components/tool-card.tsx` - Reusable tool card with bookmark support and YC badges
- `client/src/components/app-layout.tsx` - Authenticated layout with shadcn sidebar

### Backend API Routes
- `GET /api/tools` - List tools with search, filters, pagination, source, sort, batch (returns `{tools, total}`)
- `GET /api/tools/new-this-week` - Tools added in the last 7 days
- `GET /api/tools/:slug` - Get tool detail
- `GET /api/tools/:slug/similar` - Get similar tools
- `GET /api/tools/recommended` - Get personalized recommendations
- `GET /api/tools/personalized-featured` - Get featured tools filtered by user interests (auth required)
- `POST /api/bookmarks` - Toggle bookmark (validates `{toolId}` with Zod)
- `GET /api/bookmarks` - Get bookmarked tool IDs
- `GET /api/bookmarks/tools` - Get bookmarked tool objects
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/profile` - Get user profile
- `PATCH /api/profile` - Update user profile (validated with Zod)
- `GET /api/newsletters` - List newsletters
- `GET /api/hn-feed` - Live Hacker News AI feed
- `GET /api/tools/categories` - Get all categories with tool counts
- `GET /api/tools/category/:category` - Get category info with sample tools
- `POST /api/sync/yc` - Manually trigger Y Combinator tools sync (with concurrency guard)
- `GET /api/sync/status` - Get sync status (lastSyncAt, result, isSyncing, toolCount)
- `POST /api/sync/hn-newsletter` - Generate newsletter from HN
- `GET /api/feed` - Personalized scrollable feed with scoring, pagination, dismiss filtering (auth required)
- `POST /api/auth/register` - Email/password registration (body: `{email, password, firstName, lastName}`)
- `POST /api/auth/login` - Email/password login (body: `{email, password}`)
- `POST /api/auth/logout` - Logout (destroys session for both auth types)
- `POST /api/feed/dismiss` - Dismiss a feed item so it no longer appears (auth required)
- `GET /api/admin/overview` - Admin dashboard stats (admin only)
- `GET /api/admin/users` - Paginated user list with search (admin only)
- `GET /api/admin/users/:userId` - User detail with profile, bookmarks, activity (admin only)
- `PATCH /api/admin/users/:userId/admin` - Toggle admin status (admin only)
- `POST /api/admin/bootstrap` - First-time admin setup (one-time, auth required)

### YC Sync System
- `server/yc-sync.ts` - Comprehensive YC sync pulling from 10 AI-related tag endpoints + full companies list
- Scans all ~5700 YC companies using keyword heuristics (AI, ML, LLM, generative, etc.)
- Auto-syncs on server startup (5s delay) and every 24 hours
- Sync status tracked in-memory with concurrency guard (prevents duplicate syncs)
- Currently syncs 2000+ AI-related tools with batch, team size, status, YC URL
- `GET /api/sync/status` exposes sync state to frontend

### Database Tables
- `users` - Replit Auth users with isAdmin flag (managed by auth integration)
- `sessions` - Session storage (managed by auth integration)
- `user_profiles` - User preferences (industry, job title, AI level, email frequency, emailNotifications, pushNotifications, lastEmailSentAt)
- `tools` - AI tool directory (2000+ tools: 20 manual + 2000+ YC-synced with ycBatch, ycUrl, ycTeamSize)
- `user_bookmarks` - User bookmark associations
- `feed_dismissals` - Tracks dismissed feed items per user (userId, feedItemId)
- `newsletters` - Newsletter archive

### Public vs Protected Access
- **Public**: Landing page (`/`), Tools directory (`/tools`), Tool detail (`/tools/:slug`)
- **Protected (auth required)**: Dashboard, Profile, Newsletters, Bookmarking actions

### Email System (Postmark)
- `server/email-service.ts` - Postmark email service with personalized content generation
- Sends personalized emails based on user profile (goal, interests, industry)
- Respects emailFrequency preference (daily/weekly/important_only) and emailNotifications toggle
- Tracks lastEmailSentAt to prevent duplicate sends
- Falls back to console logging when POSTMARK_API_KEY is not set
- Environment variables: `POSTMARK_API_KEY` (secret), `POSTMARK_SENDER_EMAIL` (env var)

### Email API Routes
- `POST /api/emails/send-daily` - Trigger daily personalized emails to all daily subscribers
- `POST /api/emails/send-weekly` - Trigger weekly digest emails to weekly subscribers
- `POST /api/emails/test` - Send a test email (auth required, body: `{email}`)

### Personalization Engine
- Dashboard tips: Personalized by primaryGoal + industry (40+ tips)
- Recommended tools: Scored by interests (-> categories, +3), industry match (+2), difficulty match (+1), goal categories (+3)
- Featured tools: Filtered by interest-mapped categories via `/api/tools/personalized-featured`
- Dashboard shows goal badge, interest badges, personalized subtitle

### Personalized Feed System
- `server/feed-content.ts` - 50+ feed items: tips, strategies, workflows, challenges, insights, tool spotlights
- Feed scored by: goal match (+5), interest match (+3 per), industry match (+4), category match (+2), difficulty match (+2)
- Paginated with infinite scroll, filterable by type
- Dismissed items tracked in `feed_dismissals` table and excluded from future feeds
- Dashboard redesigned around scrollable feed as primary content

### SEO System
- `client/src/components/seo-head.tsx` - Reusable SEO component using react-helmet-async with JSON-LD, og:image, Twitter cards
- Every public page has unique title, description, keywords, Open Graph, and Twitter Card meta tags
- `index.html` has default meta description, keywords, author, robots directives, canonical URL
- Landing page: Organization + WebSite JSON-LD (with SearchAction), FAQPage JSON-LD, 6 feature cards, 6 use-case-by-industry cards, 8 FAQ items, 4-column footer with internal links
- Tool detail pages: heavily SEO-optimized with JSON-LD (SoftwareApplication, BreadcrumbList, FAQPage), dynamic title/description/keywords including review + pricing + alternatives keywords, breadcrumb navigation, "What is" section, "Who Uses" section, pricing section, FAQ section, gated content (features/use cases limited for non-auth), multiple CTA sign-up prompts, proper H1/H2/H3 hierarchy
- Category pages: CollectionPage + ItemList + BreadcrumbList JSON-LD, keyword-rich content with benefits, audience, industry insights
- Tools directory: CollectionPage + ItemList JSON-LD, category browse section with internal links, "About" section with keyword-rich paragraphs
- CTA sections on tool detail and category pages drive registration

## Recent Changes
- Dual authentication: Added email/password registration alongside Replit Auth
- New /auth page with "Continue with Replit" and email/password forms
- All login links across app now route to /auth page
- Comprehensive SEO & LLM optimization across all public pages
- Landing page: 6 feature cards, 6 use-case-by-industry cards, 8 FAQ items, Organization + WebSite + FAQPage JSON-LD, 4-column footer with internal links
- Tools directory: CollectionPage + ItemList JSON-LD, enriched intro text, "About" section with keyword-rich paragraphs
- Category pages: CollectionPage + ItemList + BreadcrumbList JSON-LD, enriched SEO titles/descriptions/keywords
- index.html: default meta description, keywords, author, robots directives, canonical URL
- SEO-optimized category landing pages at /tools/category/:category with rich content
- SEO meta tags on all public pages (landing, tools directory, tool detail, category)
- CTA registration prompts on tool detail and category pages for non-auth users
- Internal linking between tools directory, category pages, and tool detail pages
- Massively expanded YC sync: now pulls from 10 AI tag endpoints + full company scan (2000+ tools)
- Automatic daily sync with concurrency guard and status tracking
- Tools directory: sort by relevance/newest/name/team size, YC batch filter, live sync status
- Tool detail: YC gradient banner, Quick Facts grid, rich use case descriptions per industry
- Landing page: live tool count stats, How It Works section, YC data source credibility section
- Dashboard: New This Week widget showing recently added tools
- Personalized scrollable feed with 50+ tips, strategies, workflows, challenges, and insights
- Feed scoring engine that personalizes content order based on user profile
- Dismiss-to-evolve: users can dismiss items they've seen, feed evolves over time
- Postmark email integration for daily/weekly personalized emails
- Scoring-based recommendation engine using interests, goal, industry, and AI experience level
- 5-step onboarding survey with auto-redirect for new users
- Added HN feed sidebar to dashboard with live trending AI news
- Browser push notifications: Web Push API with VAPID keys, service worker, 3x/week rate limit per user
- Push notification subscription management on profile page with test button
- Admin panel broadcast push notifications to all subscribers
- Push notifications auto-trigger on YC sync when new tools are added
- `push_subscriptions` table stores user browser subscriptions; `push_notification_log` tracks sends for rate limiting
- Push API routes: POST /api/push/subscribe, POST /api/push/unsubscribe, GET /api/push/vapid-key, POST /api/push/test, POST /api/push/send-all (admin)
- Added notification preferences (email + push) with toggle switches on profile page
- YC integration: 2000+ YC-backed AI tools synced with batch badges
- Multi-source AI news: HN, TechCrunch, The Verge, WIRED, Ars Technica + industry-specific feeds (Healthcare IT News, MarTech, Finextra, EdSurge, Artificial Lawyer)
- News feed personalized by user industry with smart ranking (global headlines first, industry news blended in)
- Expanded AI keyword matching (40+ keywords including Claude, Gemini, Mistral, Perplexity, ChatGPT, etc.)
- 10-minute feed caching for performance

## User Preferences
- Font: Inter
- Design: Indigo/purple gradient theme for brand identity
- Clean, modern aesthetic inspired by Linear/Notion
- Platform uses Postmark for email and browser Notification API for push notifications
