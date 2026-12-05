import {
  ActivityLogItem,
  PlanWeek,
  Profile,
  Skill,
  Submission,
} from "@/lib/types";

export interface CachedSnapshot {
  profile: Profile | null;
  weeks: PlanWeek[];
  skills: Skill[];
  submission: Submission | null;
  activities: ActivityLogItem[];
  activeWeek: number;
  activeDay: number;
  lastUpdatedAt: string;
}

export interface QueuedMutation {
  id: string;
  table: string;
  op: "insert" | "update" | "upsert" | "delete";
  payload?: Record<string, unknown>;
  matchCol?: string;
  matchVal?: string;
  createdAt: string;
}

const LEGACY_LEARNER_CACHE_KEY = "skill_track_cache_learner";
const LEGACY_QUEUE_KEY = "skill_track_offline_queue";
const PROFESSOR_CACHE_KEY = "skill_track_cache_professor";
const LAST_USER_KEY = "skill_track_last_user_id";

function getLearnerCacheKey(userId?: string | null): string {
  return userId ? `${LEGACY_LEARNER_CACHE_KEY}_${userId}` : LEGACY_LEARNER_CACHE_KEY;
}

function getQueueKey(userId?: string | null): string {
  return userId ? `${LEGACY_QUEUE_KEY}_${userId}` : LEGACY_QUEUE_KEY;
}

export function getLastActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_USER_KEY);
  } catch {
    return null;
  }
}

export function setLastActiveUserId(userId: string): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.setItem(LAST_USER_KEY, userId);
  } catch {
    // ignore
  }
}

export function clearLastActiveUserId(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LAST_USER_KEY);
  } catch {
    // ignore
  }
}

export function saveCachedSnapshot(
  role: "learner" | "professor",
  snapshot: CachedSnapshot,
  userId?: string | null
): void {
  if (typeof window === "undefined") return;
  try {
    const key = role === "professor" ? PROFESSOR_CACHE_KEY : getLearnerCacheKey(userId);
    window.localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCachedSnapshot(
  role: "learner" | "professor",
  userId?: string | null
): CachedSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    if (role === "learner" && !userId) return null;
    const key = role === "professor" ? PROFESSOR_CACHE_KEY : getLearnerCacheKey(userId);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as CachedSnapshot;
  } catch {
    return null;
  }
}

export function clearCachedSnapshot(
  role: "learner" | "professor",
  userId?: string | null
): void {
  if (typeof window === "undefined") return;
  try {
    if (role === "professor") {
      window.localStorage.removeItem(PROFESSOR_CACHE_KEY);
    } else {
      if (userId) {
        window.localStorage.removeItem(getLearnerCacheKey(userId));
      }
      window.localStorage.removeItem(LEGACY_LEARNER_CACHE_KEY);
    }
  } catch {
    // ignore
  }
}

export function enqueueOfflineMutation(
  mutation: Omit<QueuedMutation, "id" | "createdAt">,
  userId?: string | null
): void {
  if (typeof window === "undefined") return;
  const resolvedUserId = userId || getLastActiveUserId();
  if (!resolvedUserId) return;
  try {
    const existing = getOfflineQueue(resolvedUserId);
    existing.push({
      ...mutation,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    });
    window.localStorage.setItem(getQueueKey(resolvedUserId), JSON.stringify(existing));
  } catch {
    // ignore
  }
}

export function getOfflineQueue(userId?: string | null): QueuedMutation[] {
  if (typeof window === "undefined") return [];
  const resolvedUserId = userId || getLastActiveUserId();
  if (!resolvedUserId) return [];
  try {
    const raw = window.localStorage.getItem(getQueueKey(resolvedUserId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearOfflineQueue(userId?: string | null): void {
  if (typeof window === "undefined") return;
  const resolvedUserId = userId || getLastActiveUserId();
  try {
    if (resolvedUserId) {
      window.localStorage.removeItem(getQueueKey(resolvedUserId));
    }
    window.localStorage.removeItem(LEGACY_QUEUE_KEY);
  } catch {
    // ignore
  }
}

export async function clearSwRuntimeCaches(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: "CLEAR_RUNTIME_CACHES" });
    }
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(
        keys
          .filter((key) => !key.startsWith("skill-track-static-"))
          .map((key) => window.caches.delete(key))
      );
    }
  } catch {
    // ignore
  }
}

export function isOfflineError(err: unknown): boolean {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  const msg =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message).toLowerCase()
      : "";
  return msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("load failed");
}
