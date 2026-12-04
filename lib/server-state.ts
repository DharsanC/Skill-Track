import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const DEV_MODE_MESSAGE =
  "The application is currently in development mode. Professor access is temporarily unavailable while updates are in progress. Please check back soon.";

export interface AppServerState {
  developmentMode: boolean;
  activeWeek: number;
  activeDay: number;
  lastUpdatedAt: string;
}

const STATE_FILE = path.join(process.cwd(), ".skill-track-state.json");

function readLocalState(): AppServerState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return {
        developmentMode: Boolean(parsed.developmentMode),
        activeWeek: Number(parsed.activeWeek) || 1,
        activeDay: Number(parsed.activeDay) || 1,
        lastUpdatedAt: typeof parsed.lastUpdatedAt === "string" ? parsed.lastUpdatedAt : new Date().toISOString(),
      };
    }
  } catch {
    // ignore
  }
  return {
    developmentMode: false,
    activeWeek: 1,
    activeDay: 1,
    lastUpdatedAt: new Date().toISOString(),
  };
}

function writeLocalState(partial: Partial<AppServerState>): AppServerState {
  const current = readLocalState();
  const next: AppServerState = {
    ...current,
    ...partial,
  };
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // ignore if filesystem is read-only
  }
  return next;
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || url.includes("placeholder")) return null;
  return createSupabaseAdmin(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getServerAppState(userId?: string): Promise<AppServerState> {
  const local = readLocalState();
  const admin = getAdminClient();
  if (!admin) return local;

  try {
    const query = userId
      ? admin.from("profiles").select("*").eq("id", userId).maybeSingle()
      : admin.from("profiles").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle();

    const { data, error } = await query;
    if (!error && data) {
      return {
        developmentMode:
          typeof data.development_mode === "boolean"
            ? data.development_mode
            : local.developmentMode,
        activeWeek:
          typeof data.active_week === "number" ? data.active_week : local.activeWeek,
        activeDay:
          typeof data.active_day === "number" ? data.active_day : local.activeDay,
        lastUpdatedAt:
          typeof data.last_updated_at === "string"
            ? data.last_updated_at
            : data.updated_at || local.lastUpdatedAt,
      };
    }
  } catch {
    // fall back to local state
  }
  return local;
}

export async function updateServerAppState(
  userId: string | undefined,
  updates: Partial<AppServerState>
): Promise<AppServerState> {
  const next = writeLocalState(updates);
  const admin = getAdminClient();
  if (!admin || !userId) return next;

  try {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.developmentMode !== undefined) dbUpdates.development_mode = updates.developmentMode;
    if (updates.activeWeek !== undefined) dbUpdates.active_week = updates.activeWeek;
    if (updates.activeDay !== undefined) dbUpdates.active_day = updates.activeDay;
    if (updates.lastUpdatedAt !== undefined) dbUpdates.last_updated_at = updates.lastUpdatedAt;

    if (Object.keys(dbUpdates).length > 0) {
      await admin.from("profiles").update(dbUpdates).eq("id", userId);
    }
  } catch {
    // If columns aren't migrated in Supabase yet, local state still persists
  }

  return next;
}
