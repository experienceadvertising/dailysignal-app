# DailySignal App — Comprehensive Code Audit Report

**Date:** 2026-03-16
**Scope:** Full-stack audit of server, client, schema, configuration, and dashboard features

---

## Executive Summary

The DailySignal app is a well-structured React/TypeScript full-stack application with generally good patterns. However, this audit identified **50+ issues** across security, performance, data integrity, UX, and code quality. The most critical findings involve **SQL injection vectors**, **missing authentication on admin endpoints**, **XSS vulnerabilities**, and **database schema gaps**.

---

## CRITICAL ISSUES (Fix Immediately)

### 1. SQL Injection in Search Parameters
- **Files:** `server/storage.ts:161`, `server/storage.ts:549`, `server/storage.ts:809`
- **Issue:** User input directly concatenated into SQL via string interpolation (`ILIKE ${'%' + params.search + '%'}`).
- **Impact:** Attackers can execute arbitrary SQL through search fields.
- **Fix:** Use Drizzle's parameterized query bindings properly.

### 2. Unauthenticated Admin Sync Endpoints
- **Files:** `server/routes.ts:479-494`, `server/routes.ts:545-553`
- **Issue:** `POST /api/sync/yc` and `POST /api/sync/hn-newsletter` have **no authentication or authorization checks**.
- **Impact:** Anyone can trigger expensive sync operations, causing resource exhaustion or data corruption.
- **Fix:** Add `isAuthenticated, isAdmin` middleware to these endpoints.

### 3. XSS via dangerouslySetInnerHTML (Multiple Locations)
- **Files:** `client/src/pages/learning.tsx:704-712`, `client/src/pages/articles.tsx` (similar pattern)
- **Issue:** Rendering HTML content without sanitization: `dangerouslySetInnerHTML={{ __html: lessonDetail.contentHtml }}`.
- **Impact:** Stored XSS if content originates from any untrusted source.
- **Fix:** Sanitize with DOMPurify before rendering.

### 4. XSS in Server-Generated HTML
- **File:** `server/hn-rss.ts:256`
- **Issue:** `<a href="${item.link}">${item.title}</a>` — RSS item titles are not HTML-escaped before insertion.
- **Impact:** Reflected XSS through crafted RSS content.
- **Fix:** Escape all dynamic values in HTML templates.

### 5. Contact Form Does Not Send Data
- **File:** `client/src/pages/contact.tsx:17-26`
- **Issue:** Form submission only shows a toast — **no API call is made**. Users believe they sent a message but nothing happens.
- **Impact:** Complete feature failure; user messages are silently lost.
- **Fix:** Implement `POST /api/contact` endpoint and wire it up.

### 6. Known CVE in Dependency (rollup via Vite)
- **Vulnerability:** GHSA-mw96-cpmx-2vgc — arbitrary file write via path traversal in rollup (transitive via Vite).
- **Impact:** Build-time file write vulnerability.
- **Fix:** Update Vite and rollup to patched versions.

---

## HIGH PRIORITY ISSUES

### 7. Missing Authorization on Unsubscribe Endpoint
- **File:** `server/routes.ts:804`
- **Issue:** `GET /api/unsubscribe` uses `uid` from query parameter without verifying it matches the authenticated user.
- **Impact:** Any user can unsubscribe any other user by guessing their ID.
- **Fix:** Verify `req.user.claims.sub === uid` before processing.

### 8. Missing Database Foreign Key Constraints
- **File:** `shared/schema.ts`
- **Issue:** 10+ tables reference `userId` or other foreign keys without actual FK constraints in the schema.
- **Impact:** Data integrity — orphan records, broken references.
- **Fix:** Add `.references(() => users.id)` to all FK columns.

### 9. Missing Database Indexes
- **File:** `shared/schema.ts`
- **Issue:** No indexes on frequently queried columns: `tools.slug`, `userProfiles.userId`, `userBookmarks.userId+toolId`, `lessons.courseId+slug`.
- **Impact:** Query performance degrades significantly as data grows.
- **Fix:** Add appropriate indexes in schema/migrations.

### 10. Boolean Fields Stored as Text
- **File:** `shared/schema.ts`
- **Issue:** Fields like `onboardingCompleted`, `emailNotifications`, `pushNotifications` are stored as `text` instead of `boolean`.
- **Impact:** Causes brittle string comparisons (`=== "true"`) throughout the codebase (e.g., `client/src/App.tsx:48`).
- **Fix:** Migrate to proper boolean columns.

### 11. Race Condition in Sync Status Management
- **File:** `server/scheduler.ts:6-19`
- **Issue:** `syncStatus` is shared mutable state without locking. Concurrent requests can trigger simultaneous syncs.
- **Fix:** Use database-backed locking or a proper mutex.

### 12. N+1 Query in Push Notifications
- **File:** `server/storage.ts:681-693`
- **Issue:** Fetches ALL push subscriptions, then loops through each user calling `getPushCountThisWeek(userId)` individually.
- **Fix:** Single SQL query with JOIN and GROUP BY.

### 13. Course Preview Links to Wrong Page
- **File:** `client/src/pages/courses.tsx:281-302`
- **Issue:** Preview button links to `/articles` instead of the actual course preview.
- **Fix:** Link to the correct course URL.

### 14. In-Memory Rate Limiting (Not Production-Ready)
- **File:** `server/routes.ts:817-835`
- **Issue:** Rate limiting via `inviteRateMap` (a plain Map) — resets on restart, not cluster-safe.
- **Fix:** Use Redis-backed or database-backed rate limiting.

### 15. Overly Permissive CSP Headers
- **File:** `server/index.ts`
- **Issue:** `script-src 'self' 'unsafe-inline' 'unsafe-eval' https:` — allows arbitrary inline scripts and eval.
- **Fix:** Remove `'unsafe-inline'` and `'unsafe-eval'`; use nonces or hashes.

### 16. Missing Security Headers
- **Issue:** No `Strict-Transport-Security`, `Permissions-Policy`, or `X-Permitted-Cross-Domain-Policies` headers.
- **Fix:** Add standard security headers via middleware.

---

## MEDIUM PRIORITY ISSUES

### 17. Unvalidated Integer Parsing
- **File:** `server/routes.ts:304-306, 363, 389, 671-672`
- **Issue:** `parseInt()` without bounds checking; could return NaN or allow unbounded queries (`limit=999999999`).
- **Fix:** `Math.min(Math.max(parseInt(...) || 10, 1), 100)`.

### 18. Missing Input Length Validation
- **File:** `server/routes.ts:18-33`
- **Issue:** Profile fields like `biggestPainPoint`, `industry`, `jobTitle` have no `.max()` length constraints.
- **Fix:** Add Zod `.max()` validators on all string fields.

### 19. Hardcoded Admin Email
- **File:** `server/email-service.ts:951`
- **Issue:** `const adminEmail = "evan@experienceadvertising.com"` — personal email in source code.
- **Fix:** Use `process.env.ADMIN_EMAIL`.

### 20. Duplicate Interest-to-Category Mapping
- **Files:** `server/storage.ts:234-264`, `server/storage.ts:307-326`, `server/routes.ts:562-573`, `server/email-service.ts:27-38`
- **Issue:** Same mapping object defined in 4 different locations.
- **Fix:** Extract to a single shared constant.

### 21. Missing Error States in Dashboard
- **File:** `client/src/pages/dashboard.tsx`
- **Issue:** No error UI when `/api/feed` fails — just shows empty state. Users can't distinguish between "no data" and "error."
- **Fix:** Add explicit error state rendering.

### 22. Newsletters Page Is Duplicate of AI News
- **File:** `client/src/pages/newsletters.tsx`
- **Issue:** Page duplicates `/news` with misleading title "AI News Feed" instead of newsletter functionality.
- **Fix:** Implement actual newsletter management or consolidate pages.

### 23. Missing Memoization in Dashboard
- **File:** `client/src/pages/dashboard.tsx`
- **Issue:** `FeedCard` components re-render unnecessarily (no `React.memo`). `formatFeedBody` (lines 156-238) runs complex regex on every render.
- **Fix:** Wrap with `React.memo`, use `useMemo` for expensive computations.

### 24. No Image Lazy Loading
- **Files:** `client/src/pages/dashboard.tsx:484`, `client/src/components/tool-card.tsx`
- **Issue:** Tool logos and images not lazy-loaded.
- **Fix:** Add `loading="lazy"` attribute.

### 25. Inconsistent Query Key Patterns
- **Files:** Multiple client pages
- **Issue:** Mix of string arrays, string templates, and nested arrays for React Query keys — can cause caching bugs.
- **Fix:** Standardize to one pattern (e.g., `["/api/resource", params]`).

### 26. Missing `.env.example` File
- **Issue:** No documentation of the 14+ required environment variables. No validation at startup.
- **Fix:** Create `.env.example` and add startup validation.

### 27. PWA Manifest Issues
- **File:** `client/public/manifest.json`
- **Issue:** Invalid icon purpose attribute, missing lifecycle handling in service worker.
- **Fix:** Correct manifest and add proper SW lifecycle events.

### 28. Race Condition in Bookmark Toggle
- **File:** `server/storage.ts:380-393`
- **Issue:** Non-atomic check-then-act: checks if bookmark exists, then inserts/deletes. Concurrent requests can create duplicates.
- **Fix:** Use `ON CONFLICT` clause or unique constraint.

### 29. Missing Quiz Validation
- **File:** `server/routes.ts:1073-1093`
- **Issue:** Quiz submission casts `quiz.questions` to `any[]` without validating answer array length matches question count.
- **Fix:** Validate answers length equals questions length.

### 30. Weak Certificate Serial Numbers
- **File:** `server/routes.ts:1103`
- **Issue:** `Date.now().toString(36)` is predictable and sequential.
- **Fix:** Use `crypto.randomUUID()`.

---

## LOW PRIORITY ISSUES

### 31. Synchronous File I/O in Request Handlers
- **File:** `server/static.ts:9, 35-36`
- **Issue:** `fs.existsSync()` and `fs.readFileSync()` block the event loop.

### 32. Error Messages Leak Implementation Details
- **File:** `server/routes.ts:857-858`
- **Issue:** Internal error messages (e.g., "InactiveRecipient" from Postmark) exposed to clients.

### 33. Missing ARIA Labels on Icon Buttons
- **File:** `client/src/components/install-prompt.tsx:164-166`
- **Issue:** Icon-only buttons without `aria-label`.

### 34. Weak Email Validation
- **Files:** `client/src/components/app-layout.tsx:138`, `client/src/pages/onboarding.tsx`, `client/src/pages/profile.tsx`
- **Issue:** Simplistic regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` misses many invalid formats.

### 35. Missing Keyboard Navigation for Dashboard Filters
- **File:** `client/src/pages/dashboard.tsx:876-898`
- **Issue:** Horizontally scrolling filter bar not keyboard navigable.

### 36. Hardcoded Magic Numbers
- **Files:** `server/routes.ts:466-470` (hour thresholds), `server/routes.ts:1087` (passing score 70), `server/push-service.ts:8` (MAX_PUSH_PER_WEEK = 3)
- **Fix:** Extract to named constants.

### 37. 404 Page Shows Developer Message
- **File:** `client/src/pages/not-found.tsx:17`
- **Issue:** "Did you forget to add the page to the router?" — user-facing page shows developer hint.
- **Fix:** Show helpful navigation back to dashboard.

### 38. Sitemap Limited to 500 Tools
- **File:** `server/routes.ts:123`
- **Issue:** `tools.slice(0, 500)` — remaining tools excluded from sitemap.
- **Fix:** Implement paginated sitemaps.

### 39. Date Formatting Inconsistencies
- **Files:** Multiple client pages use different date formatting approaches.
- **Fix:** Create shared utility function.

### 40. Unused Imports
- `client/src/pages/landing.tsx` — `Helmet` imported but `SEOHead` used instead.
- `client/src/pages/learning.tsx:456` — `isLessonRoute` declared but unused.

### 41. Missing `.gitignore` Entries
- **Issue:** Missing entries for `.env*`, IDE configs, build artifacts, certificate files.

### 42. No Offline Detection
- **Issue:** PWA has no handling for offline state or sync queuing.

### 43. Missing TypeScript Strict Mode Gaps
- **Issue:** 11+ instances of `as any` type casts across the codebase, weakening type safety.

---

## POSITIVE FINDINGS

- Clean component structure with good separation of concerns
- Proper use of React Query for server state management
- Good TypeScript typing throughout most of the codebase
- Well-organized page routes with logical hierarchy
- Consistent Tailwind CSS styling
- Proper error boundary implementation
- Good SEO metadata handling via `SEOHead` component
- Mobile-responsive design patterns
- Loading skeleton patterns for perceived performance
- Drizzle ORM for type-safe database queries

---

## RECOMMENDED FIX ORDER

### Phase 1 — Critical (Immediate)
| # | Issue | Files |
|---|-------|-------|
| 1 | Fix SQL injection in search | `server/storage.ts` |
| 2 | Authenticate sync endpoints | `server/routes.ts` |
| 3 | Sanitize HTML (XSS) | `learning.tsx`, `articles.tsx`, `hn-rss.ts` |
| 4 | Fix contact form | `client/src/pages/contact.tsx` |
| 5 | Update vulnerable rollup/Vite | `package.json` |
| 6 | Add FK constraints + indexes | `shared/schema.ts` |

### Phase 2 — High Priority (This Sprint)
| # | Issue | Files |
|---|-------|-------|
| 7 | Fix unsubscribe auth bypass | `server/routes.ts` |
| 8 | Migrate boolean text fields | `shared/schema.ts` |
| 9 | Fix CSP headers | `server/index.ts` |
| 10 | Add security headers | `server/index.ts` |
| 11 | Fix course preview link | `client/src/pages/courses.tsx` |
| 12 | Add input validation (lengths, bounds) | `server/routes.ts` |
| 13 | Fix N+1 push notification query | `server/storage.ts` |
| 14 | Add `.env.example` | Project root |

### Phase 3 — Medium Priority (Next Sprint)
| # | Issue | Files |
|---|-------|-------|
| 15 | Extract duplicate mappings | Shared constants |
| 16 | Add dashboard error states | `client/src/pages/dashboard.tsx` |
| 17 | Add React.memo / useMemo | Dashboard components |
| 18 | Standardize query key patterns | Client pages |
| 19 | Fix PWA manifest + service worker | `client/public/` |
| 20 | Add rate limiting via Redis/DB | `server/routes.ts` |

---

*Report generated by automated code audit on 2026-03-16.*
