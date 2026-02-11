import webpush from "web-push";
import { storage } from "./storage";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:info@dailysignal.app";

const MAX_PUSH_PER_WEEK = 3;

let pushConfigured = false;

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  pushConfigured = true;
  console.log("Web Push configured successfully");
} else {
  console.warn("VAPID keys not set — push notifications disabled");
}

export function isPushConfigured(): boolean {
  return pushConfigured;
}

interface PushPayload {
  title: string;
  body: string;
  url?: string;
  actions?: { action: string; title: string }[];
}

async function sendToSubscriptions(
  subs: { endpoint: string; p256dh: string; auth: string }[],
  payload: PushPayload
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        JSON.stringify(payload)
      );
      sent++;
    } catch (error: any) {
      if (error.statusCode === 404 || error.statusCode === 410) {
        await storage.removePushSubscription(sub.endpoint);
      }
      failed++;
    }
  }
  return { sent, failed };
}

export async function sendPushToUser(
  userId: string,
  payload: PushPayload,
  options?: { skipRateLimit?: boolean }
): Promise<{ sent: number; failed: number; rateLimited?: boolean }> {
  if (!pushConfigured) return { sent: 0, failed: 0 };

  if (!options?.skipRateLimit) {
    const weeklyCount = await storage.getPushCountThisWeek(userId);
    if (weeklyCount >= MAX_PUSH_PER_WEEK) {
      return { sent: 0, failed: 0, rateLimited: true };
    }
  }

  const subs = await storage.getPushSubscriptions(userId);
  const result = await sendToSubscriptions(subs, payload);

  if (result.sent > 0) {
    await storage.logPushNotification(userId, payload.title);
  }

  return result;
}

export async function sendPushToAll(
  payload: PushPayload,
  options?: { skipRateLimit?: boolean }
): Promise<{ sent: number; failed: number; rateLimited: number }> {
  if (!pushConfigured) return { sent: 0, failed: 0, rateLimited: 0 };

  const allSubs = await storage.getAllPushSubscriptions();
  const userSubMap = new Map<string, typeof allSubs>();
  for (const sub of allSubs) {
    const existing = userSubMap.get(sub.userId) || [];
    existing.push(sub);
    userSubMap.set(sub.userId, existing);
  }

  let totalSent = 0;
  let totalFailed = 0;
  let totalRateLimited = 0;

  for (const [userId, subs] of userSubMap) {
    if (!options?.skipRateLimit) {
      const weeklyCount = await storage.getPushCountThisWeek(userId);
      if (weeklyCount >= MAX_PUSH_PER_WEEK) {
        totalRateLimited++;
        continue;
      }
    }

    const result = await sendToSubscriptions(subs, payload);
    totalSent += result.sent;
    totalFailed += result.failed;

    if (result.sent > 0) {
      await storage.logPushNotification(userId, payload.title);
    }
  }

  return { sent: totalSent, failed: totalFailed, rateLimited: totalRateLimited };
}

export async function notifyNewTools(count: number): Promise<void> {
  if (count <= 0) return;
  await sendPushToAll({
    title: "New AI Tools on DailySignal",
    body: `${count} new AI tool${count > 1 ? "s" : ""} just added. Discover what's new!`,
    url: "/tools?sort=newest",
    actions: [{ action: "view", title: "View Tools" }],
  });
}

export async function sendTestPush(userId: string): Promise<{ sent: number; failed: number }> {
  if (!pushConfigured) return { sent: 0, failed: 0 };

  const subs = await storage.getPushSubscriptions(userId);
  return sendToSubscriptions(subs, {
    title: "DailySignal Test",
    body: "Push notifications are working! You'll get up to 3 alerts per week with AI tool updates and tips.",
    url: "/dashboard",
  });
}
