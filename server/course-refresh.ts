import OpenAI from "openai";
import { storage } from "./storage";
import type { Course, Lesson } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

let isRefreshing = false;
let lastRefreshAt: Date | null = null;
let lastRefreshResult: string | null = null;

export function getCourseRefreshStatus() {
  return {
    isRefreshing,
    lastRefreshAt,
    lastRefreshResult,
  };
}

async function enhanceLessonContent(lesson: Lesson, course: Course): Promise<string | null> {
  const currentDate = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const prompt = `You are an expert AI educator maintaining course content for DailySignal.app, a premium AI tools education platform.

TASK: Review and enhance the following lesson content to ensure it reflects the latest AI developments as of ${currentDate}. The lesson is part of the "${course.title}" course (${course.level} level).

LESSON TITLE: ${lesson.title}

CURRENT CONTENT (HTML):
${lesson.contentHtml}

RULES:
1. PRESERVE the existing HTML structure, heading hierarchy, and formatting style exactly
2. PRESERVE all existing accurate information - only update outdated references
3. Update any AI model references that are no longer current (e.g., if a model has been superseded)
4. Update pricing information if it has changed
5. Add brief mentions of significant new AI tools or capabilities released in the past 3 months, but keep additions minimal
6. Keep the same tone, difficulty level, and teaching approach
7. If the content is already up-to-date and accurate, respond with EXACTLY the text "NO_CHANGES_NEEDED" (nothing else)
8. If changes are needed, return ONLY the updated HTML content - no explanations, no markdown code blocks, just the raw HTML

IMPORTANT: Be conservative. Only make changes when information is clearly outdated. The existing content was carefully curated - preserve its quality.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 4096,
      temperature: 0.3,
    });

    const result = response.choices[0]?.message?.content?.trim();

    if (!result || result === "NO_CHANGES_NEEDED") {
      return null;
    }

    return result;
  } catch (error) {
    console.error(`Error enhancing lesson "${lesson.title}":`, error);
    return null;
  }
}

export async function refreshCourseContent(): Promise<{ updated: number; skipped: number; errors: number }> {
  if (isRefreshing) {
    console.log("Course content refresh already in progress, skipping");
    return { updated: 0, skipped: 0, errors: 0 };
  }

  isRefreshing = true;
  let updated = 0;
  let skipped = 0;
  let errors = 0;

  try {
    console.log("Starting course content refresh...");
    const allCourses = await storage.getCourses();

    for (const course of allCourses) {
      const courseLessons = await storage.getCourseLessons(course.id);

      for (const lesson of courseLessons) {
        try {
          const enhancedContent = await enhanceLessonContent(lesson, course);

          if (enhancedContent) {
            await storage.updateLessonContent(lesson.id, enhancedContent);
            console.log(`Updated lesson: "${lesson.title}" in "${course.title}"`);
            updated++;
          } else {
            skipped++;
          }

          await new Promise((resolve) => setTimeout(resolve, 1000));
        } catch (err) {
          console.error(`Error processing lesson "${lesson.title}":`, err);
          errors++;
        }
      }
    }

    lastRefreshResult = `Updated ${updated} lessons, skipped ${skipped}, errors ${errors}`;
    console.log(`Course content refresh complete: ${lastRefreshResult}`);
  } catch (error) {
    lastRefreshResult = `Refresh failed: ${error}`;
    console.error("Course content refresh failed:", error);
  } finally {
    isRefreshing = false;
    lastRefreshAt = new Date();
  }

  return { updated, skipped, errors };
}

let refreshInterval: NodeJS.Timeout | null = null;

export function startCourseRefreshScheduler() {
  const REFRESH_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

  console.log("Course content refresh scheduler started (runs weekly)");

  refreshInterval = setInterval(() => {
    refreshCourseContent().catch((err) =>
      console.error("Scheduled course refresh failed:", err)
    );
  }, REFRESH_INTERVAL_MS);
}

export function stopCourseRefreshScheduler() {
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
}
