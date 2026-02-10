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
              <h1 style="margin: 0; color: white; font-size: 24px; font-weight: 700;">AI Tips, Strategies, and Tools</h1>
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
                    <a href="${process.env.REPLIT_DEV_DOMAIN ? "https://" + process.env.REPLIT_DEV_DOMAIN : "https://ai-tools-academy.replit.app"}/tools" 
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
                You're receiving this because you signed up for ${profile.emailFrequency === "daily" ? "daily" : profile.emailFrequency === "weekly" ? "weekly" : "important"} updates at AI Tips, Strategies, and Tools.
                <br>
                <a href="${process.env.REPLIT_DEV_DOMAIN ? "https://" + process.env.REPLIT_DEV_DOMAIN : "https://ai-tools-academy.replit.app"}/profile" style="color: #4f46e5; text-decoration: none;">Update your preferences</a>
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
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "hello@ai-tools-academy.com";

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
          ? `Your Weekly ${goalLabel} Digest — AI Tips, Strategies, and Tools`
          : `Today's ${goalLabel} Tips & Tools — AI Tips, Strategies, and Tools`;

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

export async function sendTestEmail(email: string): Promise<boolean> {
  const client = getPostmarkClient();
  const senderEmail = process.env.POSTMARK_SENDER_EMAIL || "hello@ai-tools-academy.com";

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
      Subject: "Test Email — AI Tips, Strategies, and Tools",
      HtmlBody: testHtml,
      MessageStream: "outbound",
    });
    return true;
  }

  console.log(`[Email Preview] Test email would be sent to ${email}`);
  return false;
}
