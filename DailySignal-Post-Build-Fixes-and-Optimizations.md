# DailySignal.app — Post-Build Fixes & Optimizations

All changes made after the initial platform build, organized by area.

---

## Frontend / UI Fixes

- **Scroll-to-top on navigation** — Pages now scroll to the top when navigating between links instead of staying at the previous scroll position
- **Tool cards made clickable** — Entire tool cards now link to their detail page (not just the title text)
- **Scroll-to-results after filtering** — Tools directory scrolls to results section after applying filters so users don't have to manually scroll down
- **Mobile header layout** — Adapted header for improved mobile and desktop navigation with responsive layout
- **Sign-up button on public pages** — Added a prominent "Sign Up" CTA to all public-facing pages (tools, news, prompts, learning)
- **"Sign Up Free" CTA fix** — Landing page "Sign Up Free" button now routes to the registration page instead of a dead link
- **Horizontal-scroll filter bar** — Feed filter bar scrolls horizontally on mobile devices
- **Feed item formatting** — Fixed feed items to display structured content (bullet points, numbered lists) correctly instead of raw text

## Dashboard Improvements

- **Personalized greeting** — Time-based greeting (Good morning/afternoon/evening) with user's name
- **Stats cards** — Added bookmarks count, days active, and tools explored metrics
- **Daily Pick** — Highest-scored feed item highlighted at the top with star icon and amber styling
- **Relevance badges** — "Top match" and "Good match" indicators on feed cards based on personalization score
- **Feed card actions** — Added save/bookmark, copy-to-clipboard, and dismiss buttons on hover
- **Saved filter** — Dedicated "Saved" filter tab to view bookmarked feed items
- **Filter bar with counts** — Each filter (All, Tips, Strategies, etc.) shows the number of items in that category
- **Infinite scroll** — "Load more" pagination for the feed instead of showing everything at once
- **Feed refresh button** — Refresh button with spinning animation, full query reset, and toast notification
- **Notification prompt** — Dashboard prompts users to enable browser push notifications
- **Right sidebar sections** — Saved Tips, New This Week, Recommended Tools, and Hacker News AI headlines

## Personalization Engine

- **Goal-based scoring** — Feed items scored +5 for matching user's primary goal
- **Industry scoring** — +4 points for matching user's industry
- **Interest scoring** — +3 points per matching interest area
- **Pain point scoring** — +2 points for matching user's biggest pain point
- **Category scoring** — +2 points for category match
- **Difficulty scoring** — +1-2 points based on experience level alignment
- **Daily deterministic shuffle** — Items with same score get shuffled using a seeded hash so the order changes daily but stays consistent within a day
- **Tool filtering** — Recommendations exclude tools users already reported using in onboarding
- **Personalized news ordering** — AI news feed ordered by relevance to user's industry when logged in

## Onboarding Enhancements

- **Expanded from 5 to 7 steps** — Added team size and biggest pain point questions
- **Team size question** — Solo / 2-10 / 11-50 / 50+ options
- **Current tools used** — Conditional step shown only for intermediate/advanced users
- **Pain point selection** — 6 industry-relevant options that feed into personalization
- **Survey loop fix** — Fixed bug where completing the survey would loop back to step 1
- **Redirect fix** — Fixed completion redirect to go straight to dashboard instead of looping

## Email System

- **Daily emails at 9 AM UTC** — Automated scheduler for daily personalized emails
- **Weekly digest on Mondays** — Automated weekly summary emails
- **Welcome email** — New users receive a branded welcome email on registration
- **Email design overhaul** — Improved daily and weekly email layout with better structure, sections, and engagement
- **News headlines in emails** — Added breaking AI news section to daily and weekly newsletters
- **HTML escaping** — Fixed user name escaping to prevent rendering issues
- **Emoji cleanup** — Removed emojis from email content for cleaner rendering across email clients
- **Sender name fix** — Corrected the sender display name in invitation emails
- **Sender email domain** — Updated to use the verified custom domain for all outgoing emails
- **Dashboard link fix** — Fixed broken dashboard link in welcome email
- **Profile status in welcome email** — Welcome email now reflects user's onboarding completion status
- **Unsubscribe page** — Added secure token-based unsubscribe with dedicated landing page
- **Admin new-user alerts** — Administrators receive email notifications when new users register

## Email Invitations

- **Invite friends feature** — Users can invite others via email from within the app
- **Error handling** — Improved error handling for failed invitation sends
- **Sender verification** — Added proper sender domain verification checks

## Push Notifications

- **Web Push API integration** — Full browser push notification system with VAPID keys
- **Subscribe/unsubscribe** — Users can toggle push notifications from their profile
- **Test notifications** — Users can send themselves a test push
- **Admin broadcast** — Admins can send push notifications to all subscribers

## SEO & Meta Tags

- **react-helmet-async on every page** — Unique titles and descriptions per page
- **JSON-LD structured data** — Added schema.org markup for tools, courses, and articles
- **Dynamic OG tags** — Open Graph meta tags for every page (title, description, image)
- **Social crawler detection** — Server-side detection for Facebook, Twitter, Slack bots to serve pre-rendered OG tags
- **Custom share images** — Generated branded social preview images for articles and pages
- **Article share links** — Custom OG images and link previews for individual articles
- **Site title updates** — Updated title to include "Free" and refined AI productivity messaging
- **Meta description refinements** — Multiple rounds of meta tag updates for better search visibility
- **LLM compatibility** — Enhanced content structure for better AI/LLM discoverability

## AI News Feed

- **Multi-source expansion** — Expanded from Hacker News only to 10 sources: TechCrunch, The Verge, WIRED, Ars Technica, Healthcare IT News, MarTech, Finextra, EdSurge, Artificial Lawyer
- **Dedicated news page** — Moved from sidebar widget to full "Breaking AI News" page with sidebar nav entry
- **Color-coded source badges** — Each news source has a distinct color badge
- **Personalized ordering** — News stories ordered by relevance to user's industry

## Tools Directory

- **Recent tools filter** — Filtered to show only tools from recent YC batches (not decades-old companies)
- **Batch filter update** — Updated batch dropdown to only show recent/relevant batches
- **Category pages** — SEO-optimized category landing pages with descriptions and internal links
- **Similar tools** — Tool detail pages show related tools in the same category

## Learning & Content

- **Structured courses** — Full course system with lessons, quizzes, enrollment, and progress tracking
- **Certificates** — Completion certificates awarded when all lessons and quizzes are passed
- **Prompt library** — 54+ ready-to-use prompts with categories, favorites, and copy-to-clipboard
- **Articles section** — Added articles/blog section with individual article pages
- **Course content refresh** — AI-powered (gpt-4o-mini) auto-update system to keep course content current
- **Course content update** — Manually refreshed all course content to reflect 2025-2026 AI landscape
- **Article hero images** — Added hero images to key articles

## Admin Panel

- **User management** — List all users, view individual profiles, toggle admin privileges
- **Platform stats** — Overview dashboard with user counts and platform metrics
- **YC sync controls** — Trigger and monitor YC data synchronization
- **Course refresh trigger** — Admin button to trigger AI-powered course content refresh
- **Email controls** — Send daily/weekly emails manually, send test emails
- **Admin bootstrap** — Specific user auto-granted admin on server startup

## PWA & Branding

- **Favicon** — Added branded favicon across the site
- **Social preview image** — Custom OG image for social media sharing
- **Home screen install** — Added PWA manifest so users can add the app to their phone's home screen
- **Preview image updates** — Updated social sharing preview image with corrected branding text

## Bug Fixes

- **Survey completion loop** — Fixed critical bug where survey would restart after completion
- **Survey redirect loop** — Fixed secondary redirect issue by directly updating user profile data
- **Email API key** — Corrected Postmark API key configuration
- **Invitation error handling** — Added proper error handling for edge cases in email invitations
- **Feed content rendering** — Fixed structured content (lists, steps) displaying as raw text
- **Welcome email dashboard link** — Fixed broken link in welcome email pointing to wrong URL
- **Fetch library update** — Updated core HTTP request library (node-fetch) for compatibility
