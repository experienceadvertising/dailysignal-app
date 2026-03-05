import { syncYCTools } from "./yc-sync";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

let syncStatus = {
  lastSyncAt: null as Date | null,
  lastSyncResult: null as { added: number; updated: number; total: number } | null,
  isSyncing: false,
  error: null as string | null,
};

export function getSyncStatus() {
  return syncStatus;
}

export function setSyncStatus(update: Partial<typeof syncStatus>) {
  Object.assign(syncStatus, update);
}

const runAutoSync = async () => {
  if (syncStatus.isSyncing) return;
  try {
    console.log("Starting automatic YC tools sync...");
    syncStatus.isSyncing = true;
    syncStatus.error = null;
    const result = await syncYCTools();
    syncStatus.lastSyncAt = new Date();
    syncStatus.lastSyncResult = result;
    syncStatus.isSyncing = false;
    console.log(`Auto-sync complete: ${result.added} added, ${result.updated} updated, ${result.total} total`);
    if (result.added > 0) {
      try {
        const { notifyNewTools } = await import("./push-service");
        await notifyNewTools(result.added);
        console.log(`Push notifications sent for ${result.added} new tools`);
      } catch (pushErr) {
        console.error("Push notification after sync failed:", pushErr);
      }
    }
  } catch (error) {
    syncStatus.isSyncing = false;
    syncStatus.error = (error as Error).message;
    console.error("Auto-sync failed:", error);
  }
};

export function startAutoSyncScheduler() {
  setTimeout(() => runAutoSync(), 5000);
  setInterval(() => runAutoSync(), 24 * 60 * 60 * 1000);
}

export async function bootstrapAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return;
  try {
    const [user] = await db.select().from(users).where(eq(users.email, adminEmail));
    if (user && !user.isAdmin) {
      await db.update(users).set({ isAdmin: true }).where(eq(users.id, user.id));
      console.log(`Auto-set admin for ${adminEmail}`);
    }
  } catch (e) {
    console.error("Admin bootstrap error:", e);
  }
}
