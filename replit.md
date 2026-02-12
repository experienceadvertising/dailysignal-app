# DailySignal.app

## Overview
DailySignal.app is a premium AI tools education platform designed to provide users with personalized tips and recommend AI tools tailored to their industry, skill level, and goals. It integrates Y Combinator company data, aggregates AI news from multiple sources, and offers a curated tool directory, a personalized feed, and automated email updates. The platform aims to be the go-to resource for staying updated and proficient in the rapidly evolving AI landscape, serving both individuals and businesses looking to leverage AI effectively.

## User Preferences
- Font: Inter
- Design: Indigo/purple gradient theme for brand identity
- Clean, modern aesthetic inspired by Linear/Notion
- Platform uses Postmark for email and browser Notification API for push notifications

## System Architecture
The platform is built with a React + Vite + TypeScript frontend, utilizing Tailwind CSS and shadcn/ui for a modern UI. The backend is Express.js with Drizzle ORM and PostgreSQL for data storage. Authentication supports both Replit Auth (OpenID Connect) and email/password. TanStack React Query manages state on the frontend.

**Key Features:**
- **Personalized Dashboard:** Features a scrollable feed, "New This Week" section, and recommended tools based on user profiles.
- **AI Tool Directory:** A public directory with search, filters, sorting, and category browsing, including SEO-optimized detail and category pages.
- **Multi-source AI News:** Aggregates news from top AI publications with color-coded source badges.
- **User Profiles:** Manages user preferences, notification settings, and bookmarked tools.
- **Learning & Prompts:** Offers structured courses and a public prompt library.
- **Admin Panel:** Provides user management and platform statistics for administrators.
- **YC Sync System:** Automatically syncs over 2000 AI-related tools from Y Combinator, scanning companies with AI-related keywords. Sync status is tracked and exposed.
- **Course Content Auto-Update System:** AI-powered content refresh for courses using OpenAI (gpt-4o-mini) to ensure up-to-date information, preserving curated quality while updating outdated references.
- **Personalization Engine:** Scores and recommends tools, feed items, and dashboard tips based on user's primary goal, industry, interests, and AI experience level.
- **Personalized Feed System:** Generates a scrollable feed with over 50 types of content (tips, strategies, workflows) scored for relevance and allows users to dismiss items.
- **SEO System:** Comprehensive SEO implementation across all public pages using `react-helmet-async`, JSON-LD structured data, dynamic meta tags, and internal linking to maximize visibility and user acquisition.

## External Dependencies
- **Y Combinator API:** Used for daily synchronization of AI-related company data and tools.
- **Multi-source AI news feeds:** Hacker News, TechCrunch, The Verge, WIRED, Ars Technica, Healthcare IT News, MarTech, Finextra, EdSurge, Artificial Lawyer.
- **Postmark:** Email service for sending personalized email updates and notifications.
- **OpenAI (via Replit AI Integrations):** Utilized for AI-powered course content refresh.
- **Replit Auth:** OpenID Connect for user authentication.
- **PostgreSQL:** Primary database for all application data.