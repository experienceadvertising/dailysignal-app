import { ServerClient } from "postmark";
import crypto from "crypto";
import { storage } from "./storage";
import type { UserProfile, Tool } from "@shared/schema";
import { getAINewsFeed, type NewsItem } from "./hn-rss";
import { feedItems, type FeedItem } from "./feed-content";

const UNSUB_SECRET = process.env.SESSION_SECRET;
if (!UNSUB_SECRET) {
  console.warn("SESSION_SECRET not set — unsubscribe tokens will not work");
}

export function generateUnsubscribeToken(userId: string): string {
  if (!UNSUB_SECRET) throw new Error("SESSION_SECRET not configured");
  return crypto.createHmac("sha256", UNSUB_SECRET).update(userId).digest("hex");
}

export function verifyUnsubscribeToken(userId: string, token: string): boolean {
  if (!UNSUB_SECRET) return false;
  const expected = generateUnsubscribeToken(userId);
  const expectedBuf = Buffer.from(expected, "utf8");
  const tokenBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== tokenBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, tokenBuf);
}

const interestToCategory: Record<string, string[]> = {
  writing: ["Content", "Prompting"],
  coding: ["Development"],
  design: ["Design"],
  data: ["Analytics", "Finance"],
  marketing: ["Marketing", "Sales"],
  productivity: ["Productivity", "Strategy"],
  customer_support: ["Business", "Sales"],
  research: ["Learning", "Strategy"],
  video_audio: ["Content", "Design"],
  business_ops: ["Business", "HR", "Finance"],
};

const goalToCategories: Record<string, string[]> = {
  job_effectiveness: ["Productivity", "Prompting", "Strategy"],
  business_growth: ["Business", "Marketing", "Sales"],
  learn_ai: ["Learning", "Prompting", "Strategy"],
  explore_career: ["Career", "Development", "Learning"],
};

const generalTips = [
  "Combine multiple AI tools for complex workflows — use one for research and another for content creation.",
  "Start with free AI tools to understand your needs before investing in premium options.",
  "Set up AI-powered automations for repetitive tasks like email sorting and data entry.",
  "Leverage AI analytics tools to uncover patterns in your data you might miss manually.",
  "Ask AI to explain its reasoning — adding 'think step by step' to your prompts improves accuracy on complex tasks.",
  "Save your best-performing prompts in a personal library. Over time, you'll build a toolkit worth more than any course.",
  "AI works best in iterations — give it your request, evaluate, refine with feedback. Three rounds produce great results.",
  "Before pasting anything into AI, ask: 'Would I be comfortable if this became public?' Never input passwords or sensitive data.",
  "Master 3-4 AI tools deeply instead of juggling 15. Depth beats breadth for real productivity gains.",
  "The 80/20 rule applies to AI: focus on drafting text, summarizing info, analyzing data, and brainstorming ideas first.",
  "Speaking is 3x faster than typing — use voice-to-text, then have AI clean up and structure your thoughts.",
  "Don't expect perfect AI output on the first try. The best results come from giving feedback and iterating.",
];

function getPersonalizedTips(profile: UserProfile, count: number): string[] {
  const hasGoal = !!profile.primaryGoal;
  const hasInterests = profile.interests && profile.interests.length > 0;
  const hasIndustry = !!profile.industry;
  const hasLevel = !!profile.aiExperienceLevel;
  const hasProfile = hasGoal || hasInterests || hasIndustry;

  if (!hasProfile) {
    const shuffled = [...generalTips].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  const targetCategories = new Set<string>();
  if (hasInterests) {
    for (const interest of profile.interests!) {
      const cats = interestToCategory[interest];
      if (cats) cats.forEach((c) => targetCategories.add(c));
    }
  }
  if (hasGoal) {
    const cats = goalToCategories[profile.primaryGoal!];
    if (cats) cats.forEach((c) => targetCategories.add(c));
  }

  const scored = feedItems.map((item) => {
    let score = 0;

    if (hasGoal && item.goals.includes(profile.primaryGoal!)) {
      score += 5;
    }

    if (hasInterests) {
      for (const interest of profile.interests!) {
        if (item.interests.includes(interest)) {
          score += 3;
        }
      }
    }

    if (hasIndustry && item.industries.length > 0 && item.industries.includes(profile.industry!)) {
      score += 4;
    }

    if (targetCategories.has(item.category)) {
      score += 2;
    }

    if (hasLevel) {
      if (item.difficulty === "all" || item.difficulty === profile.aiExperienceLevel) {
        score += 2;
      }
    }

    score += Math.random() * 2;

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const emailTypes = ["tip", "strategy", "insight", "workflow"];
  const topItems = scored
    .filter((s) => emailTypes.includes(s.item.type))
    .slice(0, count * 3);

  if (topItems.length === 0) {
    const shuffled = [...generalTips].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  const shuffledTop = topItems.sort(() => Math.random() - 0.5).slice(0, count);

  return shuffledTop.map((s) => {
    const prefix = s.item.type === "strategy" ? `Strategy: ${s.item.title}\n` :
                   s.item.type === "workflow" ? `Workflow: ${s.item.title}\n` :
                   s.item.type === "insight" ? `Insight: ${s.item.title}\n` :
                   `${s.item.title}\n`;
    const bodyFirstPart = s.item.body.split("\n").slice(0, 3).join(" ").substring(0, 280);
    return `${prefix}${bodyFirstPart}${s.item.body.length > 280 ? "..." : ""}`;
  });
}

const goalLabels: Record<string, string> = {
  job_effectiveness: "Work Productivity",
  business_growth: "Business Growth",
  learn_ai: "AI Learning",
  explore_career: "AI Career Path",
};

function buildNewsHeadlinesHtml(headlines: NewsItem[]): string {
  if (headlines.length === 0) return "";

  const SOURCE_COLORS: Record<string, { bg: string; text: string }> = {
    "Hacker News": { bg: "#fff7ed", text: "#c2410c" },
    "TechCrunch": { bg: "#f0fdf4", text: "#15803d" },
    "The Verge": { bg: "#faf5ff", text: "#7e22ce" },
    "WIRED": { bg: "#fef2f2", text: "#dc2626" },
    "Ars Technica": { bg: "#eff6ff", text: "#2563eb" },
  };

  const headlineRows = headlines
    .map((item, i) => {
      const colors = SOURCE_COLORS[item.source] || { bg: "#f1f5f9", text: "#475569" };
      return `
      <tr>
        <td style="padding: 14px 20px; ${i < headlines.length - 1 ? "border-bottom: 1px solid #f1f5f9;" : ""}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="28" valign="top" style="padding-right: 10px;">
                <span style="font-size: 13px; font-weight: 700; color: #94a3b8;">${i + 1}.</span>
              </td>
              <td valign="top">
                <a href="${item.link}" style="color: #1e293b; text-decoration: none; font-size: 14px; font-weight: 500; line-height: 1.5;">${escapeHtml(item.title)}</a>
                <div style="margin-top: 4px;">
                  <span style="display: inline-block; background: ${colors.bg}; color: ${colors.text}; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 10px;">${item.source}</span>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    })
    .join("");

  return `
          <tr>
            <td style="padding: 24px 40px 4px;">
              <h2 style="margin: 0; font-size: 16px; font-weight: 700; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px;">Breaking AI News</h2>
              <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8;">Trending headlines from top tech sources</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 20px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #fafbfc; border-radius: 12px; border: 1px solid #e2e8f0;">
                ${headlineRows}
              </table>
            </td>
          </tr>`;
}

function buildPersonalizedIntro(profile: UserProfile, goalLabel: string): string {
  const parts: string[] = [];

  if (profile.primaryGoal && profile.industry) {
    parts.push(`Here are today's handpicked AI tips and tools tailored for ${goalLabel.toLowerCase()} in ${profile.industry}.`);
  } else if (profile.primaryGoal) {
    parts.push(`Here are today's handpicked AI tips and tools based on your ${goalLabel.toLowerCase()} goals.`);
  } else if (profile.industry) {
    parts.push(`Here are today's AI tips and tools curated for professionals in ${profile.industry}.`);
  } else {
    parts.push(`Here are today's top AI tips, strategies, and tools to help you be more informed, productive, and efficient.`);
  }

  if (profile.aiExperienceLevel === "beginner") {
    parts.push("We've focused on beginner-friendly recommendations to help you get started.");
  } else if (profile.aiExperienceLevel === "advanced") {
    parts.push("We've included advanced strategies and power-user techniques.");
  }

  return parts.join(" ");
}

function buildEmailHtml(profile: UserProfile, tools: Tool[], tips: string[], newsHeadlines: NewsItem[] = []): string {
  const goalLabel = profile.primaryGoal ? goalLabels[profile.primaryGoal] || "AI" : "AI";
  const headerTitle = profile.primaryGoal ? `Your ${goalLabel} Update` : "Your AI Productivity Update";
  const baseUrl = getBaseUrl();
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  const tipNumbers = ["01", "02", "03", "04", "05"];
  const tipItems = tips
    .map(
      (tip, i) => {
        const lines = tip.split("\n");
        const title = lines[0] || "";
        const body = lines.slice(1).join(" ").trim();
        return `
      <tr>
        <td style="padding: 16px 20px; ${i < tips.length - 1 ? "border-bottom: 1px solid #f1f5f9;" : ""}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="40" valign="top" style="padding-right: 14px;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #eef2ff, #e0e7ff); color: #4f46e5; font-size: 13px; font-weight: 700; text-align: center; line-height: 32px;">${tipNumbers[i] || String(i + 1).padStart(2, "0")}</div>
              </td>
              <td valign="top">
                <p style="margin: 0 0 4px; color: #1e293b; font-size: 14px; font-weight: 600; line-height: 1.4;">${escapeHtml(title)}</p>
                ${body ? `<p style="margin: 0; color: #475569; font-size: 13px; line-height: 1.6;">${escapeHtml(body)}</p>` : ""}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
      }
    )
    .join("");

  const toolCards = tools
    .slice(0, 3)
    .map(
      (t) => `
      <tr>
        <td style="padding: 16px 20px; border-bottom: 1px solid #f1f5f9;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="44" valign="top" style="padding-right: 14px;">
                <div style="width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; font-size: 16px; font-weight: 700; text-align: center; line-height: 40px;">${(t.name || "?")[0].toUpperCase()}</div>
              </td>
              <td valign="top">
                <a href="${t.websiteUrl || baseUrl + "/tools/" + t.slug}" style="color: #1e293b; text-decoration: none; font-weight: 600; font-size: 15px; line-height: 1.4;">${t.name}</a>
                <div style="margin-top: 4px;">
                  <span style="display: inline-block; background: #f1f5f9; color: #475569; font-size: 11px; padding: 2px 8px; border-radius: 10px;">${t.category}</span>
                  ${t.pricingType ? `<span style="display: inline-block; background: #ecfdf5; color: #059669; font-size: 11px; padding: 2px 8px; border-radius: 10px; margin-left: 4px;">${t.pricingType}</span>` : ""}
                  ${t.ycBatch ? `<span style="display: inline-block; background: #fef3c7; color: #b45309; font-size: 11px; padding: 2px 8px; border-radius: 10px; margin-left: 4px;">YC ${t.ycBatch}</span>` : ""}
                </div>
                ${t.descriptionShort ? `<p style="margin: 6px 0 0; color: #64748b; font-size: 13px; line-height: 1.5;">${t.descriptionShort}</p>` : ""}
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    )
    .join("");

  const noToolsMessage = tools.length === 0
    ? `<tr><td style="padding: 20px; text-align: center; color: #94a3b8; font-size: 14px;">Complete your profile to get personalized tool recommendations.</td></tr>`
    : "";

  const newsSection = buildNewsHeadlinesHtml(newsHeadlines);

  const frequencyLabel = profile.emailFrequency === "daily" ? "daily" : profile.emailFrequency === "weekly" ? "weekly" : "important";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9;">
    <tr>
      <td align="center" style="padding: 48px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%); padding: 36px 40px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="display: inline-block; width: 36px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 10px; text-align: center; line-height: 36px; font-size: 16px; font-weight: 800; color: white; vertical-align: middle;">DS</div>
                    <span style="vertical-align: middle; margin-left: 10px; color: white; font-size: 18px; font-weight: 700; letter-spacing: -0.3px;">DailySignal</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 16px;">
                    <h1 style="margin: 0 0 4px; color: white; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">${headerTitle}</h1>
                    <p style="margin: 0; color: rgba(255,255,255,0.7); font-size: 13px;">${dateStr}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding: 32px 40px 16px;">
              <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.7;">
                ${buildPersonalizedIntro(profile, goalLabel)}
              </p>
            </td>
          </tr>

          <!-- Tips Section -->
          <tr>
            <td style="padding: 8px 40px 4px;">
              <h2 style="margin: 0; font-size: 16px; font-weight: 700; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px;">AI Tips for You</h2>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 20px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #fafbfc; border-radius: 12px; border: 1px solid #e2e8f0;">
                ${tipItems}
              </table>
            </td>
          </tr>

          <!-- Tools Section -->
          <tr>
            <td style="padding: 24px 40px 4px;">
              <h2 style="margin: 0; font-size: 16px; font-weight: 700; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px;">Recommended Tools</h2>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 20px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #fafbfc; border-radius: 12px; border: 1px solid #e2e8f0;">
                ${toolCards}
                ${noToolsMessage}
              </table>
            </td>
          </tr>

          <!-- News Headlines -->
          ${newsSection}

          <!-- CTA -->
          <tr>
            <td align="center" style="padding: 28px 40px 16px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-right: 8px;">
                    <a href="${baseUrl}/tools" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 14px; box-shadow: 0 4px 14px rgba(79,70,229,0.4);">
                      Browse All Tools
                    </a>
                  </td>
                  <td style="padding-left: 8px;">
                    <a href="${baseUrl}/" style="display: inline-block; background: white; color: #4f46e5; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 14px; border: 1px solid #e2e8f0;">
                      My Dashboard
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 8px 40px;">
              <div style="border-top: 1px solid #e2e8f0;"></div>
            </td>
          </tr>

          <!-- Quick stat -->
          <tr>
            <td style="padding: 16px 40px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #f8fafc; border-radius: 10px; border: 1px solid #e2e8f0;">
                <tr>
                  <td width="50%" align="center" style="padding: 16px 8px; border-right: 1px solid #e2e8f0;">
                    <p style="margin: 0 0 2px; font-size: 20px; font-weight: 800; color: #4f46e5;">1,482+</p>
                    <p style="margin: 0; font-size: 12px; color: #94a3b8;">AI Tools Tracked</p>
                  </td>
                  <td width="50%" align="center" style="padding: 16px 8px;">
                    <p style="margin: 0 0 2px; font-size: 20px; font-weight: 800; color: #4f46e5;">Daily</p>
                    <p style="margin: 0; font-size: 12px; color: #94a3b8;">Updates & Syncs</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 28px 40px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #64748b; line-height: 1.6;">
                <strong style="color: #475569;">DailySignal.app</strong> &mdash; AI tips, strategies and tools to make you more productive
              </p>
              <p style="margin: 0 0 12px; font-size: 12px; color: #94a3b8; line-height: 1.6;">
                You're receiving this because you signed up for ${frequencyLabel} updates.
              </p>
              <p style="margin: 0 0 12px; font-size: 12px; color: #94a3b8;">
                <a href="${baseUrl}/profile" style="color: #4f46e5; text-decoration: none;">Update preferences</a>
                &nbsp;&middot;&nbsp;
                <a href="${baseUrl}/tools" style="color: #4f46e5; text-decoration: none;">Browse tools</a>
                &nbsp;&middot;&nbsp;
                <a href="${baseUrl}/" style="color: #4f46e5; text-decoration: none;">Dashboard</a>
              </p>
              <p style="margin: 0; font-size: 12px;">
                <a href="${baseUrl}/unsubscribe?uid=${profile.userId}&token=${generateUnsubscribeToken(profile.userId)}" style="color: #94a3b8; text-decoration: underline;">Unsubscribe from all emails</a>
                &nbsp;&middot;&nbsp;
                <a href="${baseUrl}/profile" style="color: #94a3b8; text-decoration: underline;">Change email frequency</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendContactEmail(name: string, email: string, message: string, adminEmail: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";
  if (!client) {
    console.log(`[Contact Form] From: ${name} <${email}>\nMessage: ${message}`);
    return false;
  }
  await client.sendEmail({
    From: senderEmail,
    To: adminEmail,
    Subject: `[DailySignal Contact] Message from ${name}`,
    HtmlBody: `<h2>Contact Form Submission</h2>
<p><strong>Name:</strong> ${name}</p>
<p><strong>Email:</strong> ${email}</p>
<p><strong>Message:</strong></p>
<p>${message.replace(/\n/g, "<br>")}</p>`,
    TextBody: `Contact Form Submission\n\nName: ${name}\nEmail: ${email}\nMessage:\n${message}`,
    ReplyTo: email,
    MessageStream: "outbound",
  });
  return true;
}

function getPostmarkClient(): ServerClient | null {
  const token = process.env.POSTMARK_API_KEY;
  if (!token) {
    console.warn("POSTMARK_API_KEY not set — email sending disabled");
    return null;
  }
  return new ServerClient(token);
}

function shouldSendEmail(profile: UserProfile): boolean {
  if (profile.emailNotifications !== "enabled") return false;
  if (!profile.contactEmail) return false;
  if (profile.onboardingCompleted !== "true") return false;

  const now = new Date();
  const lastSent = profile.lastEmailSentAt;

  if (!lastSent) return true;

  const hoursSinceLastSend = (now.getTime() - new Date(lastSent).getTime()) / (1000 * 60 * 60);

  switch (profile.emailFrequency) {
    case "daily":
      return hoursSinceLastSend >= 20;
    case "weekly":
      return hoursSinceLastSend >= 160;
    case "important_only":
      return hoursSinceLastSend >= 160;
    default:
      return hoursSinceLastSend >= 20;
  }
}

export async function sendPersonalizedEmails(frequency: "daily" | "weekly" | "all" = "daily"): Promise<{
  sent: number;
  skipped: number;
  errors: number;
}> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";

  const profiles = await storage.getEmailableProfiles(frequency);
  let sent = 0;
  let skipped = 0;
  let errors = 0;

  let newsHeadlines: NewsItem[] = [];
  try {
    const allNews = await getAINewsFeed();
    newsHeadlines = allNews.slice(0, 5);
  } catch (err) {
    console.warn("Failed to fetch news for newsletter:", err);
  }

  for (const profile of profiles) {
    if (!shouldSendEmail(profile)) {
      skipped++;
      continue;
    }

    try {
      const tips = getPersonalizedTips(profile, 3);
      const tools = await storage.getRecommendedTools(profile.userId);
      const html = buildEmailHtml(profile, tools, tips, newsHeadlines);

      const goalLabel = profile.primaryGoal ? goalLabels[profile.primaryGoal] || "AI" : "";
      const industryLabel = profile.industry || "";
      let subject: string;
      if (frequency === "weekly") {
        subject = goalLabel
          ? `Your Weekly ${goalLabel} Digest — DailySignal.app`
          : `Your Weekly AI Productivity Digest — DailySignal.app`;
      } else {
        if (goalLabel && industryLabel) {
          subject = `${goalLabel} Tips for ${industryLabel} — DailySignal.app`;
        } else if (goalLabel) {
          subject = `Today's ${goalLabel} Tips & Tools — DailySignal.app`;
        } else {
          subject = `Today's AI Tips & Strategies — DailySignal.app`;
        }
      }

      if (client) {
        await client.sendEmail({
          From: senderEmail,
          To: profile.contactEmail!,
          Subject: subject,
          HtmlBody: html,
          MessageStream: "outbound",
        });
        await storage.markEmailSent(profile.userId);
      } else {
        console.log(`[Email Preview] Would send to ${profile.contactEmail}: "${subject}"`);
      }

      sent++;
    } catch (error) {
      console.error(`Failed to send email to ${profile.contactEmail}:`, error);
      errors++;
    }
  }

  return { sent, skipped, errors };
}

function getBaseUrl(): string {
  return process.env.APP_BASE_URL || "https://dailysignal.app";
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function buildWelcomeEmailHtml(firstName: string): string {
  const safeFirstName = escapeHtml(firstName);
  const baseUrl = getBaseUrl();
  const steps = [
    {
      num: "1",
      title: "Explore Your Dashboard",
      desc: "Your personalized feed of AI tips, strategies, and tool recommendations is ready — and it evolves as you use it.",
      cta: "View Dashboard",
      url: `${baseUrl}/dashboard`,
    },
    {
      num: "2",
      title: "Browse AI Tools",
      desc: "Explore our directory of 1,482+ AI tools — filtered by category, pricing, and use case.",
      cta: "Explore Tools",
      url: `${baseUrl}/tools`,
    },
    {
      num: "3",
      title: "Stay in the Loop",
      desc: "Get the latest AI news, strategies, and tool recommendations delivered to your inbox on your schedule.",
      cta: "Manage Preferences",
      url: `${baseUrl}/profile`,
    },
  ];

  const stepRows = steps
    .map(
      (s) => `
      <tr>
        <td style="padding: 20px 24px; border-bottom: 1px solid #f1f5f9;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="48" valign="top" style="padding-right: 16px;">
                <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; font-size: 18px; font-weight: 700; text-align: center; line-height: 40px;">${s.num}</div>
              </td>
              <td valign="top">
                <p style="margin: 0 0 4px; font-size: 16px; font-weight: 600; color: #1e293b;">${s.title}</p>
                <p style="margin: 0 0 12px; font-size: 14px; color: #64748b; line-height: 1.5;">${s.desc}</p>
                <a href="${s.url}" style="display: inline-block; font-size: 13px; font-weight: 600; color: #4f46e5; text-decoration: none;">${s.cta} &rarr;</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    )
    .join("");

  const highlights = [
    { label: "1,482+ AI Tools", sub: "Curated & YC-backed" },
    { label: "Personalized Feed", sub: "Tips tailored to you" },
    { label: "Email Updates", sub: "Daily or weekly digest" },
  ];

  const highlightCells = highlights
    .map(
      (h) => `
      <td width="33%" align="center" style="padding: 16px 8px;">
        <p style="margin: 0 0 2px; font-size: 14px; font-weight: 600; color: #1e293b;">${h.label}</p>
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">${h.sub}</p>
      </td>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9;">
    <tr>
      <td align="center" style="padding: 48px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header with gradient -->
          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%); padding: 48px 40px 40px; text-align: center;">
              <div style="width: 56px; height: 56px; margin: 0 auto 20px; background: rgba(255,255,255,0.2); border-radius: 14px; line-height: 56px; font-size: 24px; font-weight: 800; color: white;">DS</div>
              <h1 style="margin: 0 0 8px; color: white; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Welcome to DailySignal</h1>
              <p style="margin: 0; color: rgba(255,255,255,0.85); font-size: 16px; line-height: 1.5;">Your AI productivity journey starts now</p>
            </td>
          </tr>

          <!-- Personal greeting -->
          <tr>
            <td style="padding: 36px 40px 8px;">
              <p style="margin: 0 0 16px; font-size: 17px; color: #1e293b; line-height: 1.7;">
                Hi ${safeFirstName},
              </p>
              <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.7;">
                Thanks for joining DailySignal! We're here to help you discover the best AI tools, learn smarter strategies, and become more productive every single day.
              </p>
            </td>
          </tr>

          <!-- Highlights bar -->
          <tr>
            <td style="padding: 24px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
                <tr>
                  ${highlightCells}
                </tr>
              </table>
            </td>
          </tr>

          <!-- Getting started steps -->
          <tr>
            <td style="padding: 8px 40px 4px;">
              <h2 style="margin: 0 0 4px; font-size: 18px; font-weight: 700; color: #1e293b;">Here's what's waiting for you</h2>
              <p style="margin: 0; font-size: 14px; color: #94a3b8;">Everything is set up and ready to go</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 16px 16px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                ${stepRows}
              </table>
            </td>
          </tr>

          <!-- Primary CTA -->
          <tr>
            <td align="center" style="padding: 24px 40px 36px;">
              <a href="${baseUrl}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 40px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; letter-spacing: 0.2px; box-shadow: 0 4px 14px rgba(79,70,229,0.4);">
                Go to My Dashboard
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 28px 40px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #64748b; line-height: 1.6;">
                <strong style="color: #475569;">DailySignal.app</strong> &mdash; AI tips, strategies and tools to make you more productive
              </p>
              <p style="margin: 0; font-size: 12px; color: #94a3b8; line-height: 1.6;">
                <a href="${baseUrl}/profile" style="color: #4f46e5; text-decoration: none;">Manage preferences</a>
                &nbsp;&middot;&nbsp;
                <a href="${baseUrl}/tools" style="color: #4f46e5; text-decoration: none;">Browse tools</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendWelcomeEmail(email: string, firstName: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";
  const html = buildWelcomeEmailHtml(firstName || "there");

  if (client) {
    try {
      await client.sendEmail({
        From: senderEmail,
        To: email,
        Subject: `Welcome to DailySignal, ${firstName || "there"}! Your AI journey starts now`,
        HtmlBody: html,
        MessageStream: "outbound",
      });
      return true;
    } catch (error) {
      console.error(`Failed to send welcome email to ${email}:`, error);
      return false;
    }
  }

  console.log(`[Email Preview] Welcome email would be sent to ${email}`);
  return false;
}

export async function sendInviteEmail(
  friendName: string,
  friendEmail: string,
  senderName: string
): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";
  const baseUrl = getBaseUrl();
  const safeFriendName = escapeHtml(friendName || "there");
  const safeSenderName = escapeHtml(senderName || "A friend");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f1f5f9;">
    <tr>
      <td align="center" style="padding: 48px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">

          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%); padding: 48px 40px 40px; text-align: center;">
              <div style="width: 56px; height: 56px; margin: 0 auto 20px; background: rgba(255,255,255,0.2); border-radius: 14px; line-height: 56px; font-size: 24px; font-weight: 800; color: white;">DS</div>
              <h1 style="margin: 0 0 8px; color: white; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">You've Been Invited!</h1>
              <p style="margin: 0; color: rgba(255,255,255,0.85); font-size: 15px; line-height: 1.5;">${safeSenderName} thinks you'd love DailySignal</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 36px 40px 16px;">
              <p style="margin: 0 0 16px; font-size: 17px; color: #1e293b; line-height: 1.7;">
                Hi ${safeFriendName},
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; color: #475569; line-height: 1.7;">
                ${safeSenderName} invited you to join <strong>DailySignal</strong> &mdash; a platform that delivers personalized AI tips, strategies, and tool recommendations to help you work smarter and stay ahead.
              </p>
              <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.7;">
                Whether you're looking to automate workflows, discover the best AI tools for your industry, or simply learn what's new in AI &mdash; DailySignal has you covered.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 16px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
                <tr>
                  <td width="33%" align="center" style="padding: 20px 8px; border-right: 1px solid #e2e8f0;">
                    <p style="margin: 0 0 2px; font-size: 18px; font-weight: 700; color: #4f46e5;">1,482+</p>
                    <p style="margin: 0; font-size: 12px; color: #94a3b8;">AI Tools</p>
                  </td>
                  <td width="33%" align="center" style="padding: 20px 8px; border-right: 1px solid #e2e8f0;">
                    <p style="margin: 0 0 2px; font-size: 18px; font-weight: 700; color: #4f46e5;">Daily</p>
                    <p style="margin: 0; font-size: 12px; color: #94a3b8;">Personalized Tips</p>
                  </td>
                  <td width="33%" align="center" style="padding: 20px 8px;">
                    <p style="margin: 0 0 2px; font-size: 18px; font-weight: 700; color: #4f46e5;">Free</p>
                    <p style="margin: 0; font-size: 12px; color: #94a3b8;">To Join</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding: 28px 40px 36px;">
              <a href="${baseUrl}/auth" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 44px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 16px; letter-spacing: 0.2px; box-shadow: 0 4px 14px rgba(79,70,229,0.4);">
                Join DailySignal &mdash; It's Free
              </a>
            </td>
          </tr>

          <tr>
            <td style="padding: 28px 40px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center;">
              <p style="margin: 0 0 8px; font-size: 13px; color: #64748b; line-height: 1.6;">
                <strong style="color: #475569;">DailySignal.app</strong> &mdash; AI tips, strategies and tools to make you more productive
              </p>
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                <a href="${baseUrl}" style="color: #4f46e5; text-decoration: none;">Visit DailySignal.app</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  if (client) {
    try {
      const result = await client.sendEmail({
        From: senderEmail,
        To: friendEmail,
        Subject: `${safeSenderName} invited you to DailySignal — Discover the best AI tools & tips`,
        HtmlBody: html,
        MessageStream: "outbound",
      });
      console.log(`Invite email sent to ${friendEmail} (MessageID: ${result.MessageID})`);
      return true;
    } catch (error: any) {
      console.error(`Failed to send invite email to ${friendEmail}:`, error?.message || error);
      throw error;
    }
  }

  console.log(`[Email Preview] Invite email would be sent to ${friendEmail} from ${safeSenderName}`);
  return false;
}

export async function sendTestEmail(email: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";

  let newsHeadlines: NewsItem[] = [];
  try {
    const allNews = await getAINewsFeed();
    newsHeadlines = allNews.slice(0, 5);
  } catch (err) {
    console.warn("Failed to fetch news for test email:", err);
  }

  const testHtml = buildEmailHtml(
    {
      id: "test",
      userId: "test",
      contactEmail: email,
      primaryGoal: "job_effectiveness",
      employmentStatus: "employed",
      industry: "Marketing",
      jobTitle: "Marketing Manager",
      aiExperienceLevel: "intermediate",
      interests: ["marketing", "productivity"],
      emailFrequency: "daily",
      emailNotifications: "enabled",
      pushNotifications: "disabled",
      onboardingCompleted: "true",
      lastEmailSentAt: null,
      updatedAt: new Date(),
    } as UserProfile,
    [],
    getPersonalizedTips(
      { primaryGoal: "job_effectiveness" } as UserProfile,
      3
    ),
    newsHeadlines
  );

  if (client) {
    await client.sendEmail({
      From: senderEmail,
      To: email,
      Subject: "Test Email — DailySignal.app",
      HtmlBody: testHtml,
      MessageStream: "outbound",
    });
    return true;
  }

  console.log(`[Email Preview] Test email would be sent to ${email}`);
  return false;
}

let emailSchedulerInterval: NodeJS.Timeout | null = null;

export function startEmailScheduler() {
  const client = getPostmarkClient();
  if (!client) {
    console.log("Email scheduler: Postmark not configured, skipping automatic emails");
    return;
  }

  console.log("Email scheduler started — daily emails at ~9 AM UTC, weekly digest on Mondays");

  const checkAndSend = async () => {
    const now = new Date();
    const hour = now.getUTCHours();
    const dayOfWeek = now.getUTCDay();

    if (hour === 9) {
      try {
        if (dayOfWeek === 1) {
          const weeklyResult = await sendPersonalizedEmails("weekly");
          console.log(`[Email Scheduler] Weekly digest sent: ${weeklyResult.sent} sent, ${weeklyResult.skipped} skipped, ${weeklyResult.errors} errors`);
        }

        const dailyResult = await sendPersonalizedEmails("daily");
        console.log(`[Email Scheduler] Daily emails sent: ${dailyResult.sent} sent, ${dailyResult.skipped} skipped, ${dailyResult.errors} errors`);
      } catch (err) {
        console.error("[Email Scheduler] Failed to send scheduled emails:", err);
      }
    }
  };

  emailSchedulerInterval = setInterval(checkAndSend, 60 * 60 * 1000);

  const now = new Date();
  if (now.getUTCHours() === 9) {
    checkAndSend();
  }
}

export function stopEmailScheduler() {
  if (emailSchedulerInterval) {
    clearInterval(emailSchedulerInterval);
    emailSchedulerInterval = null;
  }
}

export async function sendNewUserNotification(newUserEmail: string, firstName: string, authMethod: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";
  const adminEmail = process.env.ADMIN_EMAIL || "info@dailysignal.app";
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f8fafc; padding: 40px 20px;">
  <div style="max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
    <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 24px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 20px;">New User Registration</h1>
    </div>
    <div style="padding: 24px;">
      <p style="color: #334155; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">A new user just signed up for DailySignal.app:</p>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        <tr><td style="padding: 8px 12px; color: #64748b; font-size: 14px;">Name</td><td style="padding: 8px 12px; color: #1e293b; font-size: 14px; font-weight: 600;">${firstName}</td></tr>
        <tr style="background: #f8fafc;"><td style="padding: 8px 12px; color: #64748b; font-size: 14px;">Email</td><td style="padding: 8px 12px; color: #1e293b; font-size: 14px; font-weight: 600;">${newUserEmail}</td></tr>
        <tr><td style="padding: 8px 12px; color: #64748b; font-size: 14px;">Auth Method</td><td style="padding: 8px 12px; color: #1e293b; font-size: 14px; font-weight: 600;">${authMethod}</td></tr>
        <tr style="background: #f8fafc;"><td style="padding: 8px 12px; color: #64748b; font-size: 14px;">Registered</td><td style="padding: 8px 12px; color: #1e293b; font-size: 14px; font-weight: 600;">${dateStr}</td></tr>
      </table>
      <a href="https://dailysignal.app/admin" style="display: inline-block; background: #4f46e5; color: #ffffff; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600;">View Admin Panel</a>
    </div>
  </div>
</body>
</html>`;

  if (client) {
    try {
      await client.sendEmail({
        From: senderEmail,
        To: adminEmail,
        Subject: `New User: ${firstName} (${newUserEmail}) just joined DailySignal`,
        HtmlBody: html,
        MessageStream: "outbound",
      });
      console.log(`[Email] Admin notification sent for new user: ${newUserEmail}`);
      return true;
    } catch (err) {
      console.error("[Email] Failed to send admin notification:", err);
      return false;
    }
  }

  console.log(`[Email Preview] Admin notification for new user: ${newUserEmail}`);
  return false;
}
