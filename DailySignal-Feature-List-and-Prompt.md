# DailySignal.app — Complete Feature List & Replit Agent Prompt

---

## Complete Feature List

### Public Landing Page
- Hero section with gradient branding and CTA
- Stats bar (tool count, news sources, prompt count)
- "Everything You Need" feature showcase (6 features)
- "AI Tools for Every Industry" use cases
- "How It Works" 3-step section
- Popular AI Tools carousel (live from database)
- "Newest from Y Combinator" section (6 most recent YC startups)
- "Powered by Quality Data" platform highlights
- FAQ accordion
- Social media OG meta tags with crawler detection for link previews

### Authentication
- Replit Auth (OpenID Connect) — one-click login
- Email/password registration and login
- Auto-redirect new users to onboarding

### Onboarding Survey (7 steps)
- Primary goal selection
- Employment status + industry + job title
- AI experience level + current tools used (conditional)
- Biggest pain point
- Interest areas (multi-select)
- Team size
- Email address + email frequency preference
- Skip option at any step

### Personalized Dashboard
- Time-based greeting with user's name
- Stats cards (bookmarks, days active, tools explored)
- Personalized "Your AI Feed" with 64+ content items scored by profile
- "Daily Pick" — highest-scored item highlighted at top
- Relevance indicators ("Top match" / "Good match") on feed cards
- Feed card actions: save/bookmark, copy to clipboard, dismiss
- Feed filters with item counts: All, Tips, Strategies, Workflows, Challenges, Insights, Spotlights, Saved
- Horizontal-scroll filter bar on mobile
- Infinite scroll / "Load more" pagination
- Refresh feed button
- Right sidebar: Saved Tips, New This Week tools, Recommended Tools, Hacker News AI feed

### AI Tool Directory (Public)
- Search with debounced input
- Multi-filter: category, pricing type, difficulty level, YC batch
- Sort: newest, A-Z, team size
- Tool cards with category badges, pricing labels, difficulty indicators
- Tool detail pages with long descriptions, features, similar tools
- Category pages with SEO-optimized content
- 1,400+ tools synced daily from Y Combinator

### AI News Feed (Public)
- Multi-source aggregation: Hacker News, TechCrunch, The Verge, WIRED, Ars Technica, Healthcare IT News, MarTech, Finextra, EdSurge, Artificial Lawyer
- Color-coded source badges
- Industry-personalized ordering when logged in
- External link-outs to original articles

### Learning / Courses
- Structured courses with lessons and quizzes
- Course enrollment and progress tracking
- Quiz submission with scoring and pass/fail
- Lesson completion tracking
- Course completion certificates
- AI-powered course content auto-refresh (OpenAI gpt-4o-mini, weekly)

### Prompt Library (Public)
- 54+ ready-to-use prompts
- Category filtering
- Individual prompt detail pages
- Favorite/unfavorite prompts (logged in)
- Copy prompt to clipboard

### User Profile
- View/edit preferences: email, industry, job title, experience level, email frequency
- Email notification toggle
- Push notification toggle (Web Push API with VAPID keys)
- Bookmarked tools list

### Email System
- Daily personalized email at 9 AM UTC
- Weekly digest on Mondays
- "Important only" frequency option
- Test email sending
- Welcome email for new users
- Unsubscribe page with token-based opt-out
- Powered by Postmark

### Push Notifications
- Browser push via Web Push API
- Subscribe/unsubscribe management
- Test push notification
- Admin: send push to all subscribers

### Admin Panel
- User management (list, view, toggle admin)
- Platform statistics overview
- YC sync trigger + status monitoring
- Course content refresh trigger
- Email sending controls (daily/weekly/test)

### SEO & Technical
- react-helmet-async on every page with unique titles and descriptions
- JSON-LD structured data
- Dynamic meta tags
- Internal linking across tools, categories, prompts
- Social crawler detection (Facebook, Twitter, Slack) with pre-rendered OG tags
- Dark mode support with theme toggle

### Data Systems
- YC Company Sync: scans 2,000+ Y Combinator companies for AI keywords, auto-creates/updates tool entries
- Personalization engine: scores content by goal (+5), industry (+4), interests (+3 each), pain point (+2), category (+2), difficulty (+1-2)
- Tool recommendations filter out tools user already uses

---

## Replit Agent Prompt

Replace all `[BRACKETED]` sections with your industry-specific details before pasting into a new Replit Agent session.

---

**Build [YOUR PLATFORM NAME] — a personalized [INDUSTRY] intelligence platform**

I want to build a full-stack web app modeled after DailySignal.app but for the [INDUSTRY] space. Here's the complete feature set I need:

**Tech Stack:** React + Vite + TypeScript frontend, Express.js backend, Drizzle ORM + PostgreSQL, Tailwind CSS + shadcn/ui, TanStack React Query. Use Replit Auth (OpenID Connect) for authentication.

**Core Architecture:**

1. **Public landing page** with hero section, stats bar, feature showcase, use cases by sub-industry, "How It Works," popular [resources] carousel, FAQ accordion, and full SEO (react-helmet-async, OG tags, JSON-LD structured data, social crawler detection for link previews).

2. **7-step onboarding survey** that collects: primary goal (4 options relevant to [INDUSTRY]), employment status + sub-industry + job title, experience level + [tools/resources] already used (conditional), biggest pain point (6 options), interest areas (10 multi-select options), team size, and email + frequency preference. Every field should persist to the user profile and drive personalization.

3. **Personalized dashboard** with time-based greeting, stats cards, a scored content feed (64+ items across types like tips, strategies, workflows, challenges, insights, spotlights), a highlighted "Daily Pick" (highest-scored item), relevance badges ("Top match"/"Good match"), card actions (save/bookmark, copy to clipboard, dismiss), filters with item counts, infinite scroll, refresh button, and a right sidebar with saved items, new [resources] this week, recommended [resources], and industry news.

4. **Personalization engine** that scores every feed item and resource recommendation using: goal (+5 pts), sub-industry (+4), interests (+3 each), pain point (+2), category match (+2), difficulty level (+1-2). Items with same scores get deterministic daily shuffling via seeded hash. [Resource] recommendations should filter out [resources] users already have.

5. **[Resource] directory** (public) with search, multi-filter (category, pricing, difficulty), sort options, detail pages with similar [resources], and category landing pages — all SEO-optimized.

6. **Multi-source news feed** (public) aggregating from [LIST YOUR 5-10 INDUSTRY NEWS SOURCES]. Color-coded source badges, industry-personalized ordering when logged in.

7. **Structured courses** with lessons, quizzes (scored with pass/fail), enrollment, progress tracking, completion certificates, and AI-powered content auto-refresh using OpenAI (gpt-4o-mini) on a weekly schedule.

8. **[Resource type] library** (public, 50+ items) with categories, detail pages, favorites, and copy-to-clipboard.

9. **Email system** using Postmark: daily personalized emails at 9 AM UTC, weekly digest on Mondays, "important only" option, welcome emails, test sending, and token-based unsubscribe page.

10. **Push notifications** via Web Push API with VAPID keys, subscribe/unsubscribe, and admin broadcast.

11. **User profile page** for editing all preferences, notification toggles, and viewing bookmarked [resources].

12. **Admin panel** with user management, platform stats, data sync controls, content refresh triggers, and email/push sending tools.

13. **Dark mode** with theme toggle and proper CSS variable setup.

**Data & Content:** I will provide detailed industry research, [resource] data, news sources, and content for the feed items, courses, and [resource type] library. The platform should be designed to ingest this content and personalize it based on user profiles.

**Design:** Clean, modern aesthetic inspired by Linear/Notion. Use Inter font. [YOUR BRAND COLOR] gradient theme for brand identity. Follow shadcn/ui component patterns throughout.

**Important constraints:** Bind frontend to 0.0.0.0:5000. Use Replit's built-in PostgreSQL. No Docker or virtual environments. Use Replit integrations for API key management.
