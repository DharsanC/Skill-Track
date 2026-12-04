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

const LEARNER_CACHE_KEY = "skill_track_cache_learner";
const PROFESSOR_CACHE_KEY = "skill_track_cache_professor";
const QUEUE_KEY = "skill_track_offline_queue";

export function saveCachedSnapshot(role: "learner" | "professor", snapshot: CachedSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    const key = role === "professor" ? PROFESSOR_CACHE_KEY : LEARNER_CACHE_KEY;
    window.localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCachedSnapshot(role: "learner" | "professor"): CachedSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const key = role === "professor" ? PROFESSOR_CACHE_KEY : LEARNER_CACHE_KEY;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as CachedSnapshot;
  } catch {
    return null;
  }
}

export function enqueueOfflineMutation(mutation: Omit<QueuedMutation, "id" | "createdAt">): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getOfflineQueue();
    existing.push({
      ...mutation,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    });
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(existing));
  } catch {
    // ignore
  }
}

export function getOfflineQueue(): QueuedMutation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearOfflineQueue(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(QUEUE_KEY);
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
