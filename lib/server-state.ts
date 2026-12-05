import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

export const DEV_MODE_MESSAGE =
  "The platform is currently under maintenance. Professor access will be available again once maintenance is complete. Please check back shortly.";

export interface AppServerState {
  developmentMode: boolean;
  activeWeek: number;
  activeDay: number;
  lastUpdatedAt: string;
}

const STATE_FILE = path.join(process.cwd(), ".skill-track-state.json");
const GLOBAL_SETTINGS_ID = "global";

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL);
}

function readLocalState(): AppServerState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return {
        developmentMode: Boolean(parsed.developmentMode),
        activeWeek: Number(parsed.activeWeek) || 1,
        activeDay: Number(parsed.activeDay) || 1,
        lastUpdatedAt:
          typeof parsed.lastUpdatedAt === "string"
            ? parsed.lastUpdatedAt
            : new Date().toISOString(),
      };
    }
  } catch (err) {
    console.error("[server-state] Failed to read local state file:", err instanceof Error ? err.message : "unknown error");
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

function safeFallbackOnReadFailure(local: AppServerState): AppServerState {
  // On Vercel, if persisted Development Mode cannot be read, fail closed for Professor access
  // (treat developmentMode as ON so Professor stays blocked; Learner side is unaffected).
  if (isVercelRuntime()) {
    return {
      developmentMode: true,
      activeWeek: 1,
      activeDay: 1,
      lastUpdatedAt: new Date().toISOString(),
    };
  }
  return local;
}

export async function getServerAppState(userId?: string): Promise<AppServerState> {
  const local = readLocalState();
  const admin = getAdminClient();
  if (!admin) {
    if (isVercelRuntime()) {
      console.error("[server-state] Missing Supabase admin configuration on Vercel during read.");
    }
    return safeFallbackOnReadFailure(local);
  }

  let globalSettings: Record<string, unknown> | null = null;
  let globalReadFailed = false;
  let profileRow: Record<string, unknown> | null = null;

  try {
    const { data, error } = await admin
      .from("app_settings")
      .select("development_mode, active_week, active_day, last_updated_at")
      .eq("id", GLOBAL_SETTINGS_ID)
      .maybeSingle();

    if (error) {
      globalReadFailed = true;
      console.error("[server-state] Supabase app_settings read error:", error.message, error.code || "");
    } else if (data) {
      globalSettings = data as Record<string, unknown>;
    }
  } catch (err) {
    globalReadFailed = true;
    console.error("[server-state] Unexpected error reading app_settings:", err instanceof Error ? err.message : "unknown error");
  }

  try {
    const query = userId
      ? admin.from("profiles").select("*").eq("id", userId).maybeSingle()
      : admin
        .from("profiles")
        .select("*")
        .order("last_updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    const { data, error } = await query;
    if (error) {
      console.error("[server-state] Supabase profiles read error:", error.message, error.code || "");
    } else if (data) {
      profileRow = data as Record<string, unknown>;
    }
  } catch (err) {
    console.error("[server-state] Unexpected error reading profiles:", err instanceof Error ? err.message : "unknown error");
  }

  if (globalReadFailed && !profileRow) {
    return safeFallbackOnReadFailure(local);
  }

  // If app_settings row doesn't exist yet (and read didn't fail), seed once with ignoreDuplicates: true
  if (!globalSettings && !globalReadFailed) {
    const seedState: AppServerState = {
      developmentMode:
        typeof profileRow?.development_mode === "boolean"
          ? profileRow.development_mode
          : local.developmentMode,
      activeWeek:
        typeof profileRow?.active_week === "number"
          ? profileRow.active_week
          : local.activeWeek,
      activeDay:
        typeof profileRow?.active_day === "number"
          ? profileRow.active_day
          : local.activeDay,
      lastUpdatedAt:
        typeof profileRow?.last_updated_at === "string"
          ? profileRow.last_updated_at
          : typeof profileRow?.updated_at === "string"
            ? profileRow.updated_at
            : local.lastUpdatedAt,
    };

    try {
      const { error: seedError } = await admin.from("app_settings").upsert(
        {
          id: GLOBAL_SETTINGS_ID,
          development_mode: seedState.developmentMode,
          active_week: seedState.activeWeek,
          active_day: seedState.activeDay,
          last_updated_at: seedState.lastUpdatedAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
      if (seedError) {
        console.error("[server-state] Supabase app_settings seed error:", seedError.message, seedError.code || "");
      }
    } catch (err) {
      console.error("[server-state] Unexpected error seeding app_settings:", err instanceof Error ? err.message : "unknown error");
    }

    return seedState;
  }

  if (!globalSettings && globalReadFailed) {
    // app_settings failed on Vercel: fail closed for developmentMode if Vercel, otherwise use profileRow/local
    if (isVercelRuntime()) {
      return {
        developmentMode: true,
        activeWeek:
          userId && typeof profileRow?.active_week === "number"
            ? profileRow.active_week
            : 1,
        activeDay:
          userId && typeof profileRow?.active_day === "number"
            ? profileRow.active_day
            : 1,
        lastUpdatedAt:
          userId && typeof profileRow?.last_updated_at === "string"
            ? profileRow.last_updated_at
            : new Date().toISOString(),
      };
    }
    return {
      developmentMode:
        typeof profileRow?.development_mode === "boolean"
          ? profileRow.development_mode
          : local.developmentMode,
      activeWeek:
        typeof profileRow?.active_week === "number" ? profileRow.active_week : local.activeWeek,
      activeDay:
        typeof profileRow?.active_day === "number" ? profileRow.active_day : local.activeDay,
      lastUpdatedAt:
        typeof profileRow?.last_updated_at === "string"
          ? profileRow.last_updated_at
          : local.lastUpdatedAt,
    };
  }

  return {
    developmentMode:
      typeof globalSettings?.development_mode === "boolean"
        ? globalSettings.development_mode
        : isVercelRuntime()
          ? true
          : local.developmentMode,
    activeWeek:
      userId && typeof profileRow?.active_week === "number"
        ? profileRow.active_week
        : typeof globalSettings?.active_week === "number"
          ? globalSettings.active_week
          : local.activeWeek,
    activeDay:
      userId && typeof profileRow?.active_day === "number"
        ? profileRow.active_day
        : typeof globalSettings?.active_day === "number"
          ? globalSettings.active_day
          : local.activeDay,
    lastUpdatedAt:
      userId && typeof profileRow?.last_updated_at === "string"
        ? profileRow.last_updated_at
        : typeof globalSettings?.last_updated_at === "string"
          ? globalSettings.last_updated_at
          : local.lastUpdatedAt,
  };
}

export async function updateServerAppState(
  userId: string | undefined,
  updates: Partial<AppServerState>
): Promise<AppServerState> {
  const admin = getAdminClient();
  const vercel = isVercelRuntime();

  if (!admin) {
    if (vercel) {
      console.error("[server-state] Missing Supabase admin configuration on Vercel during write.");
      throw new Error("Server storage is not configured.");
    }
    return writeLocalState(updates);
  }

  const current = await getServerAppState(userId);
  const merged: AppServerState = {
    developmentMode:
      updates.developmentMode !== undefined ? updates.developmentMode : current.developmentMode,
    activeWeek: updates.activeWeek !== undefined ? updates.activeWeek : current.activeWeek,
    activeDay: updates.activeDay !== undefined ? updates.activeDay : current.activeDay,
    lastUpdatedAt:
      updates.lastUpdatedAt !== undefined ? updates.lastUpdatedAt : current.lastUpdatedAt,
  };

  const { error: upsertErr } = await admin.from("app_settings").upsert(
    {
      id: GLOBAL_SETTINGS_ID,
      development_mode: merged.developmentMode,
      active_week: merged.activeWeek,
      active_day: merged.activeDay,
      last_updated_at: merged.lastUpdatedAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (upsertErr) {
    console.error("[server-state] Failed to persist app_settings:", upsertErr.message, upsertErr.code || "");
    if (vercel) {
      throw new Error("Failed to persist server state.");
    }
    return writeLocalState(updates);
  }

  if (!vercel) {
    writeLocalState(merged);
  }

  if (userId) {
    try {
      const dbUpdates: Record<string, unknown> = {};
      if (updates.developmentMode !== undefined) dbUpdates.development_mode = updates.developmentMode;
      if (updates.activeWeek !== undefined) dbUpdates.active_week = updates.activeWeek;
      if (updates.activeDay !== undefined) dbUpdates.active_day = updates.activeDay;
      if (updates.lastUpdatedAt !== undefined) dbUpdates.last_updated_at = updates.lastUpdatedAt;

      if (Object.keys(dbUpdates).length > 0) {
        dbUpdates.updated_at = new Date().toISOString();
        const { error: profileErr } = await admin.from("profiles").update(dbUpdates).eq("id", userId);
        if (profileErr) {
          console.error("[server-state] Secondary profiles update failed:", profileErr.message, profileErr.code || "");
        }
      }
    } catch (err) {
      console.error("[server-state] Unexpected error in secondary profiles update:", err instanceof Error ? err.message : "unknown error");
    }
  }

  return merged;
}
