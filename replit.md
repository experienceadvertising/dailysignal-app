# AI Tools Academy

## Overview
A premium AI tools education platform with authentication, personalized onboarding, daily newsletters, and a curated tool directory of 20 AI tools.

## Tech Stack
- **Frontend**: React + Vite + TypeScript, Tailwind CSS, shadcn/ui components, wouter routing
- **Backend**: Express.js, Drizzle ORM, PostgreSQL
- **Auth**: Replit Auth (OpenID Connect)
- **State Management**: TanStack React Query

## Project Architecture

### Frontend Pages
- `/` - Landing page (unauthenticated) or Dashboard (authenticated)
- `/dashboard` - Personalized dashboard with stats, featured tools, recommendations (auth required)
- `/tools` - Public tool directory with search, filters (category, pricing, difficulty), pagination
- `/tools/:slug` - Public tool detail page with tabs (Overview, Features, Use Cases)
- `/onboarding` - 4-step onboarding flow (industry, job title, AI level, email preference)
- `/profile` - User profile, preferences editing, bookmarked tools (auth required)
- `/newsletters` - Newsletter archive with dialog previews (auth required)

### Key Components
- `client/src/components/tool-card.tsx` - Reusable tool card with bookmark support
- `client/src/components/app-layout.tsx` - Authenticated layout with shadcn sidebar

### Backend API Routes
- `GET /api/tools` - List tools with search, filters, pagination (returns `{tools, total}`)
- `GET /api/tools/:slug` - Get tool detail
- `GET /api/tools/:slug/similar` - Get similar tools
- `GET /api/tools/recommended` - Get personalized recommendations
- `POST /api/bookmarks` - Toggle bookmark (validates `{toolId}` with Zod)
- `GET /api/bookmarks` - Get bookmarked tool IDs
- `GET /api/bookmarks/tools` - Get bookmarked tool objects
- `GET /api/dashboard/stats` - Dashboard statistics
- `POST /api/onboarding` - Save onboarding profile (validated with Zod)
- `GET /api/profile` - Get user profile
- `PATCH /api/profile` - Update user profile (validated with Zod)
- `GET /api/newsletters` - List newsletters

### Database Tables
- `users` - Replit Auth users (managed by auth integration)
- `sessions` - Session storage (managed by auth integration)
- `user_profiles` - User preferences (industry, job title, AI level, email frequency)
- `tools` - AI tool directory (20 seeded tools)
- `user_bookmarks` - User bookmark associations
- `newsletters` - Newsletter archive (4 seeded entries)

### Public vs Protected Access
- **Public**: Landing page (`/`), Tools directory (`/tools`), Tool detail (`/tools/:slug`)
- **Protected (auth required)**: Dashboard, Profile, Newsletters, Bookmarking actions

## Recent Changes
- Initial build: Full-stack AI Tools Academy with all pages, components, and 20 seeded AI tools
- Authentication via Replit Auth
- Seed data: 20 AI tools across 6 categories and 4 newsletters (idempotent seeding)
- Added Zod validation on POST/PATCH endpoints (onboarding, profile, bookmarks)
- SEO meta tags in index.html (title, description, Open Graph)
- Fixed routing: /tools and /tools/:slug are publicly accessible without login

## User Preferences
- Font: Inter
- Design: Indigo/purple gradient theme for brand identity
- Clean, modern aesthetic inspired by Linear/Notion
