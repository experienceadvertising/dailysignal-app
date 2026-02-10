import { ServerClient } from "postmark";
import { storage } from "./storage";
import type { UserProfile, Tool } from "@shared/schema";

const tipsByGoal: Record<string, string[]> = {
  job_effectiveness: [
    "Use AI meeting assistants to auto-generate action items and follow-ups after every meeting.",
    "Set up AI email drafting to respond 3x faster — then personalize before sending.",
    "Try AI-powered project management tools to auto-prioritize your task list each morning.",
    "Use AI presentation tools to create polished slide decks in minutes, not hours.",
    "Automate your weekly reports with AI summarization tools that pull data from your apps.",
    "Try an AI scheduling assistant to eliminate back-and-forth calendar coordination.",
  ],
  business_growth: [
    "Use AI chatbots to handle customer inquiries 24/7 without hiring extra support staff.",
    "Try AI-powered ad copy generators to A/B test messaging at scale.",
    "Automate your social media scheduling with AI that picks the best posting times.",
    "Use AI analytics to identify which customer segments are most profitable.",
    "Set up AI lead scoring to focus your sales team on the highest-potential prospects.",
    "Use AI for automated email sequences that nurture leads while you sleep.",
  ],
  learn_ai: [
    "Start with ChatGPT or Claude to understand conversational AI — try asking it to explain concepts.",
    "Explore AI image generators like Midjourney or DALL-E to see what creative AI can do.",
    "Try an AI code assistant even if you're not a developer — it's a great way to learn programming basics.",
    "Follow AI researchers on social media to stay ahead of the latest breakthroughs.",
    "Explore open-source AI models on Hugging Face to see what's possible beyond commercial tools.",
    "Use AI summarization tools to quickly digest long research papers and articles.",
  ],
  explore_career: [
    "Learn prompt engineering — it's one of the most in-demand AI skills right now.",
    "Try building AI-powered prototypes to showcase in job applications and portfolios.",
    "Explore AI certifications from Google, Microsoft, or AWS to boost your credentials.",
    "Use AI resume builders to optimize your CV for applicant tracking systems.",
    "Practice using multiple AI tools daily to build genuine fluency employers are looking for.",
    "Follow AI job boards to understand which roles are growing fastest.",
  ],
};

const generalTips = [
  "Combine multiple AI tools for complex workflows — use one for research and another for content creation.",
  "Start with free AI tools to understand your needs before investing in premium options.",
  "Set up AI-powered automations for repetitive tasks like email sorting and data entry.",
  "Leverage AI analytics tools to uncover patterns in your data you might miss manually.",
];

function getPersonalizedTips(profile: UserProfile, count: number): string[] {
  const pool: string[] = [];
  if (profile.primaryGoal && tipsByGoal[profile.primaryGoal]) {
    pool.push(...tipsByGoal[profile.primaryGoal]);
  }
  if (pool.length === 0) {
    pool.push(...generalTips);
  }
  const shuffled = pool.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const goalLabels: Record<string, string> = {
  job_effectiveness: "Work Productivity",
  business_growth: "Business Growth",
  learn_ai: "AI Learning",
  explore_career: "AI Career Path",
};

function buildEmailHtml(profile: UserProfile, tools: Tool[], tips: string[]): string {
  const goalLabel = profile.primaryGoal ? goalLabels[profile.primaryGoal] || "AI" : "AI";
  const greeting = "Hi there";

  const toolCards = tools
    .slice(0, 3)
    .map(
      (t) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
          <a href="${t.websiteUrl || "#"}" style="color: #4f46e5; text-decoration: none; font-weight: 600; font-size: 16px;">${t.name}</a>
          <span style="display: inline-block; background: #f3f4f6; color: #6b7280; font-size: 11px; padding: 2px 8px; border-radius: 12px; margin-left: 8px;">${t.category}</span>
          ${t.pricingType ? `<span style="display: inline-block; background: #ecfdf5; color: #059669; font-size: 11px; padding: 2px 8px; border-radius: 12px; margin-left: 4px;">${t.pricingType}</span>` : ""}
          <p style="margin: 4px 0 0; color: #6b7280; font-size: 14px; line-height: 1.5;">${t.descriptionShort || ""}</p>
        </td>
      </tr>`
    )
    .join("");

  const tipItems = tips
    .map(
      (tip) => `
      <tr>
        <td style="padding: 10px 16px; background: #f8fafc; border-left: 3px solid #4f46e5; margin-bottom: 8px; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; color: #334155; font-size: 14px; line-height: 1.6;">${tip}</p>
        </td>
      </tr>
      <tr><td style="height: 8px;"></td></tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          
          <tr>
            <td style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 32px 32px 24px;">
              <h1 style="margin: 0; color: white; font-size: 24px; font-weight: 700;">DailySignal.app</h1>
              <p style="margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px;">Your personalized ${goalLabel} update</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 24px; color: #1e293b; font-size: 16px; line-height: 1.6;">
                ${greeting}, here are today's handpicked AI tips and tools based on your preferences.
              </p>

              <h2 style="margin: 0 0 16px; color: #1e293b; font-size: 18px; font-weight: 600;">AI Tips for You</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                ${tipItems}
              </table>

              <h2 style="margin: 0 0 16px; color: #1e293b; font-size: 18px; font-weight: 600;">Recommended Tools</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                ${toolCards}
              </table>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 16px 0;">
                    <a href="${process.env.REPLIT_DEV_DOMAIN ? "https://" + process.env.REPLIT_DEV_DOMAIN : "https://dailysignal.app"}/tools" 
                       style="display: inline-block; background: #4f46e5; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
                      Explore All Tools
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; color: #94a3b8; font-size: 12px; text-align: center; line-height: 1.6;">
                You're receiving this because you signed up for ${profile.emailFrequency === "daily" ? "daily" : profile.emailFrequency === "weekly" ? "weekly" : "important"} updates at DailySignal.app.
                <br>
                <a href="${process.env.REPLIT_DEV_DOMAIN ? "https://" + process.env.REPLIT_DEV_DOMAIN : "https://dailysignal.app"}/profile" style="color: #4f46e5; text-decoration: none;">Update your preferences</a>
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

  for (const profile of profiles) {
    if (!shouldSendEmail(profile)) {
      skipped++;
      continue;
    }

    try {
      const tips = getPersonalizedTips(profile, 3);
      const tools = await storage.getRecommendedTools(profile.userId);
      const html = buildEmailHtml(profile, tools, tips);

      const goalLabel = profile.primaryGoal ? goalLabels[profile.primaryGoal] || "AI" : "AI";
      const subject =
        frequency === "weekly"
          ? `Your Weekly ${goalLabel} Digest — DailySignal.app`
          : `Today's ${goalLabel} Tips & Tools — DailySignal.app`;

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
  if (process.env.REPLIT_DEV_DOMAIN) return "https://" + process.env.REPLIT_DEV_DOMAIN;
  return "https://dailysignal.app";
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
      title: "Complete Your Profile",
      desc: "Tell us about your industry, goals, and interests so we can personalize your experience.",
      cta: "Set Up Profile",
      url: `${baseUrl}/profile`,
    },
    {
      num: "2",
      title: "Browse AI Tools",
      desc: "Explore our directory of 1,400+ AI tools — filtered by category, pricing, and use case.",
      cta: "Explore Tools",
      url: `${baseUrl}/tools`,
    },
    {
      num: "3",
      title: "Get Your Daily Feed",
      desc: "Your personalized feed of tips, strategies, and tool recommendations evolves as you use it.",
      cta: "View Dashboard",
      url: `${baseUrl}/`,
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
    { label: "1,400+ AI Tools", sub: "Curated & YC-backed" },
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
              <h2 style="margin: 0 0 4px; font-size: 18px; font-weight: 700; color: #1e293b;">Get started in 3 steps</h2>
              <p style="margin: 0; font-size: 14px; color: #94a3b8;">Set up your profile to unlock the full experience</p>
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
              <a href="${baseUrl}/" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 14px 40px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 15px; letter-spacing: 0.2px; box-shadow: 0 4px 14px rgba(79,70,229,0.4);">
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

export async function sendTestEmail(email: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "info@dailysignal.app";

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
    )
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
