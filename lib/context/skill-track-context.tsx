"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Profile,
  PlanWeek,
  Problem,
  Skill,
  Submission,
  ShareLink,
  ActivityLogItem,
  WeeklyProject,
} from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import seedData from "@/lib/seed/seed_data.json";
import {
  clearCachedSnapshot,
  clearLastActiveUserId,
  clearOfflineQueue,
  clearSwRuntimeCaches,
  enqueueOfflineMutation,
  getLastActiveUserId,
  getOfflineQueue,
  isOfflineError,
  loadCachedSnapshot,
  saveCachedSnapshot,
  setLastActiveUserId,
} from "@/lib/offline-store";
import {
  DEV_MODE_CHANNEL,
  DEV_MODE_STORAGE_KEY,
  fetchLiveDevMode,
  getSavedDevMode,
  setSavedDevMode,
} from "@/lib/dev-mode-client";

interface SkillTrackContextType {
  profile: Profile | null;
  weeks: PlanWeek[];
  skills: Skill[];
  submission: Submission | null;
  shareLink: ShareLink | null;
  activities: ActivityLogItem[];
  loading: boolean;
  saveStatus: "idle" | "saving" | "saved" | "error";
  lastUpdated: string;
  activeWeek: number;
  activeDay: number;
  isReadOnly: boolean;
  isProfessor: boolean;
  professorBlocked: boolean;
  refreshData: () => Promise<void>;
  prepareLogout: () => Promise<void>;
  setChecklistDay: (week: number, day: number) => Promise<{ ok: boolean; error?: string }>;
  toggleProblemSolved: (problemId: string, isSolved: boolean, solutionNotes?: string) => Promise<boolean>;
  toggleDayCompleted: (dayId: string, isCompleted: boolean) => Promise<boolean>;
  updateDayNotes: (dayId: string, notes: string) => Promise<boolean>;
  saveDayDraft: (
    dayId: string,
    notes: string,
    day7Url?: { projectId: string; url: string }
  ) => Promise<boolean>;
  submitDaySolution: (
    dayId: string,
    weekNumber: number,
    dayNumber: number
  ) => Promise<{ ok: boolean; completed: boolean; error?: string }>;
  advanceChecklistToNext: () => Promise<boolean>;
  updateDayConcepts: (dayId: string, concepts: string) => Promise<boolean>;
  addProblem: (
    dayId: string,
    weekNumber: number,
    dayNumber: number,
    problem: { title: string; scenario: string; complete_when: string }
  ) => Promise<boolean>;
  updateProblem: (
    problemId: string,
    updates: Partial<Pick<Problem, "title" | "scenario" | "complete_when" | "solution_notes">>
  ) => Promise<boolean>;
  deleteProblem: (problemId: string) => Promise<boolean>;
  addProject: (
    weekId: string,
    weekNumber: number,
    project: { title: string; description: string }
  ) => Promise<boolean>;
  updateProject: (projectId: string, updates: Partial<WeeklyProject>) => Promise<boolean>;
  deleteProject: (projectId: string) => Promise<boolean>;
  resetDayToDefault: (weekNumber: number, dayNumber: number) => Promise<boolean>;
  addSkill: (skill: Omit<Skill, "id" | "user_id" | "created_at" | "updated_at">) => Promise<boolean>;
  updateSkill: (id: string, updates: Partial<Skill>) => Promise<boolean>;
  deleteSkill: (id: string) => Promise<boolean>;
  updateSubmission: (updates: Partial<Submission>) => Promise<boolean>;
  updateProfile: (updates: Partial<Profile>) => Promise<boolean>;
  regenerateShareLink: () => Promise<string | null>;
  revokeShareLink: () => Promise<boolean>;
}

const SkillTrackContext = createContext<SkillTrackContextType | undefined>(undefined);

function findEarliestIncompleteDay(weeks: PlanWeek[]): { week: number; day: number } | null {
  const sortedWeeks = [...weeks].sort((a, b) => a.week_number - b.week_number);
  for (const w of sortedWeeks) {
    const sortedDays = [...(w.days || [])].sort((a, b) => a.day_number - b.day_number);
    for (const d of sortedDays) {
      if (!d.is_completed) {
        return { week: w.week_number, day: d.day_number };
      }
    }
  }
  return null;
}

function findNextIncompleteDayAfter(
  weeks: PlanWeek[],
  currentWeek: number,
  currentDay: number
): { week: number; day: number } | null {
  const currentScore = currentWeek * 10 + currentDay;
  const sortedWeeks = [...weeks].sort((a, b) => a.week_number - b.week_number);
  for (const w of sortedWeeks) {
    const sortedDays = [...(w.days || [])].sort((a, b) => a.day_number - b.day_number);
    for (const d of sortedDays) {
      if (w.week_number * 10 + d.day_number > currentScore && !d.is_completed) {
        return { week: w.week_number, day: d.day_number };
      }
    }
  }
  return findEarliestIncompleteDay(weeks);
}

interface ProviderProps {
  children: React.ReactNode;
  initialData?: {
    profile: Profile;
    weeks: PlanWeek[];
    skills: Skill[];
    submission: Submission;
    shareLink?: ShareLink | null;
    activities: ActivityLogItem[];
  };
  isReadOnly?: boolean;
}

export function SkillTrackProvider({ children, initialData, isReadOnly = false }: ProviderProps) {
  const [profile, setProfile] = useState<Profile | null>(initialData?.profile || null);
  const [weeks, setWeeks] = useState<PlanWeek[]>(initialData?.weeks || []);
  const [skills, setSkills] = useState<Skill[]>(initialData?.skills || []);
  const [submission, setSubmission] = useState<Submission | null>(initialData?.submission || null);
  const [shareLink, setShareLink] = useState<ShareLink | null>(initialData?.shareLink || null);
  const [activities, setActivities] = useState<ActivityLogItem[]>(initialData?.activities || []);

  const [loading, setLoading] = useState<boolean>(!initialData);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [activeDay, setActiveDay] = useState<number>(1);
  const [isProfessor, setIsProfessor] = useState<boolean>(false);
  const [professorBlocked, setProfessorBlocked] = useState<boolean>(() => getSavedDevMode());

  const effectiveReadOnly = isReadOnly || isProfessor;

  const supabase = createClient();

  const bumpLastUpdated = useCallback(async (fallbackTs: string) => {
    setLastUpdated(fallbackTs);
    try {
      const res = await fetch("/api/last-updated", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data?.lastUpdatedAt) {
          setLastUpdated(data.lastUpdatedAt);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const flushOfflineQueue = useCallback(async (explicitUserId?: string) => {
    if (effectiveReadOnly) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    const targetUserId = explicitUserId || profile?.id || getLastActiveUserId();
    if (!targetUserId) return;
    const queue = getOfflineQueue(targetUserId);
    if (queue.length === 0) return;

    try {
      for (const item of queue) {
        if (item.op === "insert" && item.payload) {
          const { error } = await supabase.from(item.table).insert(item.payload);
          if (error) throw error;
        } else if (item.op === "update" && item.payload && item.matchCol && item.matchVal) {
          const { error } = await supabase
            .from(item.table)
            .update(item.payload)
            .eq(item.matchCol, item.matchVal);
          if (error) throw error;
        } else if (item.op === "upsert" && item.payload) {
          const { error } = await supabase.from(item.table).upsert(item.payload);
          if (error) throw error;
        } else if (item.op === "delete" && item.matchCol && item.matchVal) {
          const { error } = await supabase
            .from(item.table)
            .delete()
            .eq(item.matchCol, item.matchVal);
          if (error) throw error;
        }
      }
      clearOfflineQueue(targetUserId);
      await fetch("/api/last-updated", { method: "POST" }).catch(() => { });
    } catch {
      // Keep remaining queue for next reconnect
    }
  }, [supabase, effectiveReadOnly, profile?.id]);

  const loadData = useCallback(async () => {
    if (isReadOnly && initialData) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Flush any queued offline mutations when online
      if (typeof navigator === "undefined" || navigator.onLine) {
        await flushOfflineQueue();
      }

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        try {
          const profRes = await fetch("/api/professor/data", { cache: "no-store" });
          if (profRes.status === 403) {
            const errData = await profRes.json().catch(() => ({}));
            if (errData?.developmentMode) {
              setSavedDevMode(true);
              setIsProfessor(true);
              setProfessorBlocked(true);
              setProfile(null);
              setWeeks([]);
              setSkills([]);
              setSubmission(null);
              setShareLink(null);
              setActivities([]);
              setLoading(false);
              return;
            }
          }
          if (profRes.ok) {
            const profData = await profRes.json();
            if (profData?.isProfessor) {
              setSavedDevMode(false);
              setProfessorBlocked(false);
              const pWeek = Number(profData.activeWeek) || 1;
              const pDay = Number(profData.activeDay) || 1;
              const pLast =
                profData.lastUpdatedAt || profData.profile?.updated_at || new Date().toISOString();
              setIsProfessor(true);
              setProfile(profData.profile || null);
              setWeeks(profData.weeks || []);
              setSkills(profData.skills || []);
              setSubmission(profData.submission || null);
              setShareLink(null);
              setActivities(profData.activities || []);
              setActiveWeek(pWeek);
              setActiveDay(pDay);
              setLastUpdated(pLast);
              saveCachedSnapshot("professor", {
                profile: profData.profile || null,
                weeks: profData.weeks || [],
                skills: profData.skills || [],
                submission: profData.submission || null,
                activities: profData.activities || [],
                activeWeek: pWeek,
                activeDay: pDay,
                lastUpdatedAt: pLast,
              });
              setLoading(false);
              return;
            }
          }
        } catch {
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            if (getSavedDevMode()) {
              setIsProfessor(true);
              setProfessorBlocked(true);
              setProfile(null);
              setWeeks([]);
              setSkills([]);
              setSubmission(null);
              setShareLink(null);
              setActivities([]);
              setLoading(false);
              return;
            }
            const cachedProf = loadCachedSnapshot("professor");
            if (cachedProf) {
              setIsProfessor(true);
              setProfessorBlocked(false);
              setProfile(cachedProf.profile);
              setWeeks(cachedProf.weeks);
              setSkills(cachedProf.skills || []);
              setSubmission(cachedProf.submission);
              setActivities(cachedProf.activities);
              setActiveWeek(cachedProf.activeWeek);
              setActiveDay(cachedProf.activeDay);
              setLastUpdated(cachedProf.lastUpdatedAt);
              setLoading(false);
              return;
            }
          }
        }

        if (typeof navigator !== "undefined" && !navigator.onLine) {
          const lastUserId = getLastActiveUserId();
          const cachedLearner = loadCachedSnapshot("learner", lastUserId);
          if (cachedLearner) {
            setIsProfessor(false);
            setProfile(cachedLearner.profile);
            setWeeks(cachedLearner.weeks);
            setSkills(cachedLearner.skills);
            setSubmission(cachedLearner.submission);
            setActivities(cachedLearner.activities);
            setActiveWeek(cachedLearner.activeWeek);
            setActiveDay(cachedLearner.activeDay);
            setLastUpdated(cachedLearner.lastUpdatedAt);
            setLoading(false);
            return;
          }
        }

        setIsProfessor(false);
        setProfile(null);
        setWeeks([]);
        setSkills([]);
        setSubmission(null);
        setShareLink(null);
        setActivities([]);
        setLoading(false);
        return;
      }

      setIsProfessor(false);
      setLastActiveUserId(user.id);

      // Load learner's checklist pointer & server lastUpdatedAt
      try {
        const clRes = await fetch("/api/checklist", { cache: "no-store" });
        if (clRes.ok) {
          const clData = await clRes.json();
          if (clData?.activeWeek) setActiveWeek(Number(clData.activeWeek));
          if (clData?.activeDay) setActiveDay(Number(clData.activeDay));
          if (clData?.lastUpdatedAt) setLastUpdated(clData.lastUpdatedAt);
        }
      } catch {
        // ignore
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
        setLastUpdated(profileData.updated_at || new Date().toISOString());
      } else {
        const fallbackName =
          (user.user_metadata?.name as string) ||
          user.email?.split("@")[0] ||
          "Learner";
        const { data: createdProfile } = await supabase
          .from("profiles")
          .upsert(
            {
              id: user.id,
              name: fallbackName,
              email: user.email || "",
            },
            { onConflict: "id" }
          )
          .select()
          .maybeSingle();

        if (createdProfile) {
          setProfile(createdProfile);
          setLastUpdated(createdProfile.updated_at || new Date().toISOString());
        }
      }

      const { data: weeksData } = await supabase
        .from("plan_weeks")
        .select(`
          *,
          days:plan_days(*, problems(*)),
          projects:weekly_projects(*)
        `)
        .eq("user_id", user.id)
        .order("week_number", { ascending: true });

      if (weeksData && weeksData.length > 0) {
        const sortedWeeks = weeksData.map((w: any) => ({
          ...w,
          days: (w.days || [])
            .sort((a: any, b: any) => a.day_number - b.day_number)
            .map((d: any) => ({
              ...d,
              problems: (d.problems || []).sort((a: any, b: any) => a.problem_number - b.problem_number),
            })),
          projects: (w.projects || []).sort((a: any, b: any) => a.project_number - b.project_number),
        }));
        setWeeks(sortedWeeks);
      } else {
        setWeeks([]);
      }

      const { data: skillsData } = await supabase
        .from("skills")
        .select("*")
        .eq("user_id", user.id)
        .order("category", { ascending: true });

      if (skillsData) setSkills(skillsData);

      const { data: subData } = await supabase
        .from("submissions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (subData) setSubmission(subData);

      const { data: linkData } = await supabase
        .from("share_links")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (linkData) setShareLink(linkData);

      const { data: actsData } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);

      if (actsData) setActivities(actsData);
    } catch (err) {
      console.error("Error loading Skill Track data:", err);
      if (isOfflineError(err)) {
        const cached = loadCachedSnapshot("learner", getLastActiveUserId());
        if (cached) {
          setProfile(cached.profile);
          setWeeks(cached.weeks);
          setSkills(cached.skills);
          setSubmission(cached.submission);
          setActivities(cached.activities);
          setActiveWeek(cached.activeWeek);
          setActiveDay(cached.activeDay);
          setLastUpdated(cached.lastUpdatedAt);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [supabase, isReadOnly, initialData, flushOfflineQueue]);

  // Persist learner snapshot to localStorage whenever core data changes
  useEffect(() => {
    if (!isProfessor && !isReadOnly && profile) {
      saveCachedSnapshot(
        "learner",
        {
          profile,
          weeks,
          skills,
          submission,
          activities,
          activeWeek,
          activeDay,
          lastUpdatedAt: lastUpdated,
        },
        profile.id
      );
    }
  }, [isProfessor, isReadOnly, profile, weeks, skills, submission, activities, activeWeek, activeDay, lastUpdated]);

  // Replay queued offline mutations when browser comes back online
  useEffect(() => {
    if (effectiveReadOnly) return;
    const handleOnline = () => {
      flushOfflineQueue().then(() => loadData());
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [effectiveReadOnly, flushOfflineQueue, loadData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Instant cross-tab, PWA, visibility, focus, online, and 5s cross-device sync for Professor view
  useEffect(() => {
    if (!isProfessor) return;

    const applyDevModeState = (blocked: boolean) => {
      setSavedDevMode(blocked);
      if (blocked) {
        setProfessorBlocked(true);
        setProfile(null);
        setWeeks([]);
        setSubmission(null);
        setActivities([]);
      } else {
        setProfessorBlocked((prev) => {
          if (prev) {
            void loadData();
          }
          return false;
        });
      }
    };

    const checkDevModeNow = async () => {
      const blocked = await fetchLiveDevMode();
      applyDevModeState(blocked);
    };

    const refreshProfessorData = async () => {
      try {
        const res = await fetch("/api/professor/data", { cache: "no-store" });
        if (res.status === 403) {
          const errData = await res.json().catch(() => ({}));
          if (errData?.developmentMode) {
            applyDevModeState(true);
          }
          return;
        }
        if (res.ok) {
          const profData = await res.json();
          if (profData?.isProfessor) {
            setSavedDevMode(false);
            setProfessorBlocked(false);
            setProfile(profData.profile || null);
            setWeeks(profData.weeks || []);
            setSubmission(profData.submission || null);
            setActivities(profData.activities || []);
            setActiveWeek(Number(profData.activeWeek) || 1);
            setActiveDay(Number(profData.activeDay) || 1);
            if (profData.lastUpdatedAt) setLastUpdated(profData.lastUpdatedAt);
          }
        }
      } catch {
        // ignore transient errors
      }
    };

    let ch: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        ch = new BroadcastChannel(DEV_MODE_CHANNEL);
        ch.onmessage = (event) => {
          if (typeof event.data?.developmentMode === "boolean") {
            applyDevModeState(event.data.developmentMode);
          }
        };
      }
    } catch {
      // ignore
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === DEV_MODE_STORAGE_KEY) {
        applyDevModeState(e.newValue === "true");
      }
    };
    const onFocusOrOnline = () => {
      void checkDevModeNow();
      void refreshProfessorData();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkDevModeNow();
        void refreshProfessorData();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrOnline);
    window.addEventListener("online", onFocusOrOnline);
    document.addEventListener("visibilitychange", onVisibility);

    // 5-second fast check for cross-device Development Mode changes
    const devModeInterval = setInterval(() => {
      void checkDevModeNow();
    }, 5000);

    // 30-second data refresh when allowed
    const dataInterval = setInterval(() => {
      if (!professorBlocked) {
        void refreshProfessorData();
      }
    }, 30000);

    return () => {
      ch?.close();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrOnline);
      window.removeEventListener("online", onFocusOrOnline);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(devModeInterval);
      clearInterval(dataInterval);
    };
  }, [isProfessor, professorBlocked, loadData]);

  const earliestIncomplete = React.useMemo(() => findEarliestIncompleteDay(weeks), [weeks]);

  const effectiveActiveWeek = React.useMemo(() => {
    if (
      earliestIncomplete &&
      earliestIncomplete.week * 10 + earliestIncomplete.day < activeWeek * 10 + activeDay
    ) {
      return earliestIncomplete.week;
    }
    return activeWeek;
  }, [earliestIncomplete, activeWeek, activeDay]);

  const effectiveActiveDay = React.useMemo(() => {
    if (
      earliestIncomplete &&
      earliestIncomplete.week * 10 + earliestIncomplete.day < activeWeek * 10 + activeDay
    ) {
      return earliestIncomplete.day;
    }
    return activeDay;
  }, [earliestIncomplete, activeWeek, activeDay]);

  const setChecklistDay = async (
    week: number,
    day: number
  ): Promise<{ ok: boolean; error?: string }> => {
    if (effectiveReadOnly) return { ok: false, error: "Read-only session" };
    setSaveStatus("saving");
    try {
      const res = await fetch("/api/checklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ week, day }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveStatus("error");
        return { ok: false, error: data?.error || "Unable to set Today's Checklist." };
      }
      setActiveWeek(Number(data.activeWeek) || week);
      setActiveDay(Number(data.activeDay) || day);
      if (data.lastUpdatedAt) setLastUpdated(data.lastUpdatedAt);
      setSaveStatus("saved");
      return { ok: true };
    } catch (err) {
      if (isOfflineError(err)) {
        setActiveWeek(week);
        setActiveDay(day);
        setSaveStatus("saved");
        return { ok: true };
      }
      setSaveStatus("error");
      return { ok: false, error: "Failed to save checklist selection." };
    }
  };

  const advanceChecklistToNext = async (): Promise<boolean> => {
    if (effectiveReadOnly) return false;
    const next = findNextIncompleteDayAfter(weeks, effectiveActiveWeek, effectiveActiveDay);
    if (!next) return false;
    const res = await setChecklistDay(next.week, next.day);
    return res.ok;
  };

  const toggleProblemSolved = async (problemId: string, isSolved: boolean, solutionNotes?: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) => ({
          ...d,
          problems: (d.problems || []).map((p) =>
            p.id === problemId
              ? {
                ...p,
                is_solved: isSolved,
                solution_notes: solutionNotes !== undefined ? solutionNotes : p.solution_notes,
                solved_at: isSolved ? timestamp : null,
                updated_at: timestamp,
              }
              : p
          ),
        })),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("problems")
          .update({
            is_solved: isSolved,
            solution_notes: solutionNotes,
            solved_at: isSolved ? timestamp : null,
            updated_at: timestamp,
          })
          .eq("id", problemId);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "problems",
          op: "update",
          matchCol: "id",
          matchVal: problemId,
          payload: {
            is_solved: isSolved,
            solution_notes: solutionNotes,
            solved_at: isSolved ? timestamp : null,
            updated_at: timestamp,
          },
        });
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to update problem:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const toggleDayCompleted = async (dayId: string, isCompleted: boolean) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          d.id === dayId
            ? {
              ...d,
              is_completed: isCompleted,
              completed_at: isCompleted ? timestamp : null,
              updated_at: timestamp,
            }
            : d
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("plan_days")
          .update({
            is_completed: isCompleted,
            completed_at: isCompleted ? timestamp : null,
            updated_at: timestamp,
          })
          .eq("id", dayId);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "plan_days",
          op: "update",
          matchCol: "id",
          matchVal: dayId,
          payload: {
            is_completed: isCompleted,
            completed_at: isCompleted ? timestamp : null,
            updated_at: timestamp,
          },
        });
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to update day:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const updateDayNotes = async (dayId: string, notes: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          d.id === dayId ? { ...d, notes, updated_at: timestamp } : d
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("plan_days")
          .update({ notes, updated_at: timestamp })
          .eq("id", dayId);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "plan_days",
          op: "update",
          matchCol: "id",
          matchVal: dayId,
          payload: { notes, updated_at: timestamp },
        });
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to save day notes:", err);
      setSaveStatus("error");
      return false;
    }
  };

  const saveDayDraft = async (
    dayId: string,
    notes: string,
    day7Url?: { projectId: string; url: string }
  ): Promise<boolean> => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          d.id === dayId ? { ...d, notes, updated_at: timestamp } : d
        ),
        projects:
          day7Url
            ? (w.projects || []).map((pr) =>
              pr.id === day7Url.projectId
                ? { ...pr, github_url: day7Url.url, updated_at: timestamp }
                : pr
            )
            : w.projects,
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error: dayErr } = await supabase
          .from("plan_days")
          .update({ notes, updated_at: timestamp })
          .eq("id", dayId);
        if (dayErr) throw dayErr;

        if (day7Url) {
          const { error: projErr } = await supabase
            .from("weekly_projects")
            .update({ github_url: day7Url.url, updated_at: timestamp })
            .eq("id", day7Url.projectId);
          if (projErr) throw projErr;
        }
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "plan_days",
          op: "update",
          matchCol: "id",
          matchVal: dayId,
          payload: { notes, updated_at: timestamp },
        });
        if (day7Url) {
          enqueueOfflineMutation({
            table: "weekly_projects",
            op: "update",
            matchCol: "id",
            matchVal: day7Url.projectId,
            payload: { github_url: day7Url.url, updated_at: timestamp },
          });
        }
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to save draft:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const submitDaySolution = async (
    dayId: string,
    weekNumber: number,
    dayNumber: number
  ): Promise<{ ok: boolean; completed: boolean; error?: string }> => {
    if (effectiveReadOnly) return { ok: false, completed: false, error: "Read-only session" };

    const targetWeek = weeks.find((w) => w.week_number === weekNumber);
    const targetDay = targetWeek?.days?.find((d) => d.id === dayId);
    if (!targetWeek || !targetDay) {
      return { ok: false, completed: false, error: "Day not found" };
    }

    const savedNotes = (targetDay.notes || "").trim();
    const savedUrl = (targetWeek.projects?.[0]?.github_url || "").trim();

    if (dayNumber === 7 && savedUrl) {
      try {
        const parsed = new URL(savedUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return {
            ok: false,
            completed: targetDay.is_completed,
            error: "Please enter a valid URL starting with http:// or https:// and save first.",
          };
        }
      } catch {
        return {
          ok: false,
          completed: targetDay.is_completed,
          error: "Please enter a valid URL starting with http:// or https:// and save first.",
        };
      }
    }

    const shouldComplete =
      dayNumber === 7
        ? savedNotes.length > 0 || savedUrl.length > 0
        : savedNotes.length > 0;

    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => {
        if (w.week_number !== weekNumber) return w;
        return {
          ...w,
          days: (w.days || []).map((d) => {
            if (d.id !== dayId) return d;
            return {
              ...d,
              is_completed: shouldComplete,
              completed_at: shouldComplete ? d.completed_at || timestamp : null,
              updated_at: timestamp,
              problems:
                dayNumber <= 6
                  ? (d.problems || []).map((p) => ({
                    ...p,
                    is_solved: shouldComplete,
                    solved_at: shouldComplete ? p.solved_at || timestamp : null,
                    updated_at: timestamp,
                  }))
                  : d.problems,
            };
          }),
          projects:
            dayNumber === 7
              ? (w.projects || []).map((pr) => ({
                ...pr,
                is_completed: shouldComplete,
                completed_at: shouldComplete ? pr.completed_at || timestamp : null,
                updated_at: timestamp,
              }))
              : w.projects,
        };
      })
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error: dayErr } = await supabase
          .from("plan_days")
          .update({
            is_completed: shouldComplete,
            completed_at: shouldComplete ? targetDay.completed_at || timestamp : null,
            updated_at: timestamp,
          })
          .eq("id", dayId);
        if (dayErr) throw dayErr;

        if (dayNumber <= 6) {
          const { error: probErr } = await supabase
            .from("problems")
            .update({
              is_solved: shouldComplete,
              solved_at: shouldComplete ? timestamp : null,
              updated_at: timestamp,
            })
            .eq("day_id", dayId);
          if (probErr) throw probErr;
        } else {
          const { error: projErr } = await supabase
            .from("weekly_projects")
            .update({
              is_completed: shouldComplete,
              completed_at: shouldComplete ? timestamp : null,
              updated_at: timestamp,
            })
            .eq("week_id", targetWeek.id);
          if (projErr) throw projErr;
        }
      }
      void bumpLastUpdated(timestamp);
      if (!shouldComplete && weekNumber * 10 + dayNumber < activeWeek * 10 + activeDay) {
        // Move active pointer back to the earliest incomplete day on the server
        const updatedWeeks = weeks.map((w) =>
          w.week_number !== weekNumber
            ? w
            : {
              ...w,
              days: (w.days || []).map((d) =>
                d.id === dayId ? { ...d, is_completed: false } : d
              ),
            }
        );
        const earliest = findEarliestIncompleteDay(updatedWeeks);
        if (earliest) {
          void setChecklistDay(earliest.week, earliest.day);
        }
      }
      setSaveStatus("saved");
      return { ok: true, completed: shouldComplete };
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "plan_days",
          op: "update",
          matchCol: "id",
          matchVal: dayId,
          payload: {
            is_completed: shouldComplete,
            completed_at: shouldComplete ? targetDay.completed_at || timestamp : null,
            updated_at: timestamp,
          },
        });
        if (dayNumber <= 6) {
          enqueueOfflineMutation({
            table: "problems",
            op: "update",
            matchCol: "day_id",
            matchVal: dayId,
            payload: {
              is_solved: shouldComplete,
              solved_at: shouldComplete ? timestamp : null,
              updated_at: timestamp,
            },
          });
        } else {
          enqueueOfflineMutation({
            table: "weekly_projects",
            op: "update",
            matchCol: "week_id",
            matchVal: targetWeek.id,
            payload: {
              is_completed: shouldComplete,
              completed_at: shouldComplete ? timestamp : null,
              updated_at: timestamp,
            },
          });
        }
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return { ok: true, completed: shouldComplete };
      }
      console.error("Failed to submit day solution:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return { ok: false, completed: targetDay.is_completed, error: "Failed to submit solution." };
    }
  };

  const updateDayConcepts = async (dayId: string, concepts: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          d.id === dayId ? { ...d, concepts, updated_at: timestamp } : d
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("plan_days")
          .update({ concepts, updated_at: timestamp })
          .eq("id", dayId);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "plan_days",
          op: "update",
          matchCol: "id",
          matchVal: dayId,
          payload: { concepts, updated_at: timestamp },
        });
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to save day concepts:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const addProblem = async (
    dayId: string,
    weekNumber: number,
    dayNumber: number,
    problem: { title: string; scenario: string; complete_when: string }
  ) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();
    const newId = crypto.randomUUID();

    const targetWeek = weeks.find((w) => w.week_number === weekNumber);
    const targetDay = targetWeek?.days?.find((d) => d.id === dayId);
    const existingNums = (targetDay?.problems || []).map((p) => p.problem_number);
    const nextNum = Math.max(0, ...existingNums) + 1;

    const newProb: Problem = {
      id: newId,
      user_id: profile?.id || "demo-user",
      day_id: dayId,
      week_number: weekNumber,
      day_number: dayNumber,
      problem_number: nextNum,
      title: problem.title,
      scenario: problem.scenario,
      complete_when: problem.complete_when,
      is_solved: false,
      solution_notes: "",
      solved_at: null,
      created_at: timestamp,
      updated_at: timestamp,
    };

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          d.id === dayId
            ? { ...d, problems: [...(d.problems || []), newProb] }
            : d
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("problems").insert({
          id: newId,
          user_id: profile.id,
          day_id: dayId,
          week_number: weekNumber,
          day_number: dayNumber,
          problem_number: nextNum,
          title: problem.title,
          scenario: problem.scenario,
          complete_when: problem.complete_when,
          is_solved: false,
          solution_notes: "",
        });
        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to add problem:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const updateProblem = async (
    problemId: string,
    updates: Partial<Pick<Problem, "title" | "scenario" | "complete_when" | "solution_notes">>
  ) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) => ({
          ...d,
          problems: (d.problems || []).map((p) =>
            p.id === problemId ? { ...p, ...updates, updated_at: timestamp } : p
          ),
        })),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("problems")
          .update({ ...updates, updated_at: timestamp })
          .eq("id", problemId);
        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      if (isOfflineError(err)) {
        enqueueOfflineMutation({
          table: "problems",
          op: "update",
          matchCol: "id",
          matchVal: problemId,
          payload: { ...updates, updated_at: timestamp },
        });
        setLastUpdated(timestamp);
        setSaveStatus("saved");
        return true;
      }
      console.error("Failed to update problem:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const deleteProblem = async (problemId: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) => ({
          ...d,
          problems: (d.problems || []).filter((p) => p.id !== problemId),
        })),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("problems").delete().eq("id", problemId);
        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to delete problem:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const addProject = async (
    weekId: string,
    weekNumber: number,
    project: { title: string; description: string }
  ) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();
    const newId = crypto.randomUUID();

    const targetWeek = weeks.find((w) => w.week_number === weekNumber);
    const existingNums = (targetWeek?.projects || []).map((p) => p.project_number);
    const nextNum = Math.max(0, ...existingNums) + 1;

    const newProj: WeeklyProject = {
      id: newId,
      user_id: profile?.id || "demo-user",
      week_id: weekId,
      week_number: weekNumber,
      project_number: nextNum,
      title: project.title,
      description: project.description,
      is_completed: false,
      github_url: "",
      deployed_url: "",
      notes: "",
      completed_at: null,
      created_at: timestamp,
      updated_at: timestamp,
    };

    setWeeks((prev) =>
      prev.map((w) =>
        w.week_number === weekNumber
          ? { ...w, projects: [...(w.projects || []), newProj] }
          : w
      )
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("weekly_projects").insert({
          id: newId,
          user_id: profile.id,
          week_id: weekId,
          week_number: weekNumber,
          project_number: nextNum,
          title: project.title,
          description: project.description,
          is_completed: false,
          github_url: "",
          deployed_url: "",
          notes: "",
        });
        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to add project:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const updateProject = async (projectId: string, updates: Partial<WeeklyProject>) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        projects: (w.projects || []).map((pr) =>
          pr.id === projectId ? { ...pr, ...updates, updated_at: timestamp } : pr
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("weekly_projects")
          .update({ ...updates, updated_at: timestamp })
          .eq("id", projectId);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update project:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const deleteProject = async (projectId: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        projects: (w.projects || []).filter((p) => p.id !== projectId),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("weekly_projects").delete().eq("id", projectId);
        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to delete project:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const resetDayToDefault = async (weekNumber: number, dayNumber: number) => {
    if (effectiveReadOnly) return false;
    const seedWeek = (seedData as any).weeks?.find((w: any) => w.week_number === weekNumber);
    const seedDay = seedWeek?.days?.find((d: any) => d.day_number === dayNumber);
    const targetWeek = weeks.find((w) => w.week_number === weekNumber);
    const targetDay = targetWeek?.days?.find((d) => d.day_number === dayNumber);

    if (!seedDay || !targetWeek || !targetDay) return false;

    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    const defaultProblems: Problem[] = (seedDay.problems || []).map((sp: any) => ({
      id: crypto.randomUUID(),
      user_id: profile?.id || "demo-user",
      day_id: targetDay.id,
      week_number: weekNumber,
      day_number: dayNumber,
      problem_number: sp.problem_number,
      title: sp.title,
      scenario: sp.scenario,
      complete_when: sp.complete_when,
      is_solved: false,
      solution_notes: "",
      solved_at: null,
      created_at: timestamp,
      updated_at: timestamp,
    }));

    const defaultProjects: WeeklyProject[] =
      dayNumber === 7
        ? (seedWeek.projects || []).map((sp: any) => ({
          id: crypto.randomUUID(),
          user_id: profile?.id || "demo-user",
          week_id: targetWeek.id,
          week_number: weekNumber,
          project_number: sp.project_number,
          title: sp.title,
          description: sp.description,
          is_completed: false,
          github_url: "",
          deployed_url: "",
          notes: "",
          completed_at: null,
          created_at: timestamp,
          updated_at: timestamp,
        }))
        : targetWeek.projects || [];

    setWeeks((prev) =>
      prev.map((w) =>
        w.week_number === weekNumber
          ? {
            ...w,
            days: (w.days || []).map((d) =>
              d.id === targetDay.id
                ? {
                  ...d,
                  concepts: seedDay.concepts || "",
                  problems: dayNumber === 7 ? d.problems : defaultProblems,
                  updated_at: timestamp,
                }
                : d
            ),
            projects: dayNumber === 7 ? defaultProjects : w.projects,
          }
          : w
      )
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error: dayErr } = await supabase
          .from("plan_days")
          .update({ concepts: seedDay.concepts || "", updated_at: timestamp })
          .eq("id", targetDay.id);
        if (dayErr) throw dayErr;

        if (dayNumber !== 7) {
          const { error: delProbErr } = await supabase
            .from("problems")
            .delete()
            .eq("day_id", targetDay.id);
          if (delProbErr) throw delProbErr;

          if (defaultProblems.length > 0) {
            const { error: insProbErr } = await supabase.from("problems").insert(
              defaultProblems.map((p) => ({
                id: p.id,
                user_id: profile.id,
                day_id: p.day_id,
                week_number: p.week_number,
                day_number: p.day_number,
                problem_number: p.problem_number,
                title: p.title,
                scenario: p.scenario,
                complete_when: p.complete_when,
                is_solved: false,
                solution_notes: "",
              }))
            );
            if (insProbErr) throw insProbErr;
          }
        } else {
          const { error: delProjErr } = await supabase
            .from("weekly_projects")
            .delete()
            .eq("week_id", targetWeek.id);
          if (delProjErr) throw delProjErr;

          if (defaultProjects.length > 0) {
            const { error: insProjErr } = await supabase.from("weekly_projects").insert(
              defaultProjects.map((pr) => ({
                id: pr.id,
                user_id: profile.id,
                week_id: pr.week_id,
                week_number: pr.week_number,
                project_number: pr.project_number,
                title: pr.title,
                description: pr.description,
                is_completed: false,
                github_url: "",
                deployed_url: "",
                notes: "",
              }))
            );
            if (insProjErr) throw insProjErr;
          }
        }
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to reset day to default:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const addSkill = async (newSkill: Omit<Skill, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const timestamp = new Date().toISOString();
    const tempId = `skill-${Date.now()}`;
    const skillObj: Skill = {
      ...newSkill,
      id: tempId,
      user_id: profile?.id || "demo-user",
      created_at: timestamp,
      updated_at: timestamp,
    };

    setSkills((prev) => [skillObj, ...prev]);

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { data, error } = await supabase
          .from("skills")
          .insert({
            user_id: profile.id,
            name: newSkill.name,
            category: newSkill.category,
            level: newSkill.level,
            status: newSkill.status,
            notes: newSkill.notes,
          })
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setSkills((prev) => prev.map((s) => (s.id === tempId ? data : s)));
        }
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to add skill:", err);
      setSkills((prev) => prev.filter((s) => s.id !== tempId));
      setSaveStatus("error");
      return false;
    }
  };

  const updateSkill = async (id: string, updates: Partial<Skill>) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previous = [...skills];
    const timestamp = new Date().toISOString();

    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates, updated_at: timestamp } : s))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("skills")
          .update({ ...updates, updated_at: timestamp })
          .eq("id", id);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update skill:", err);
      setSkills(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const deleteSkill = async (id: string) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previous = [...skills];
    setSkills((prev) => prev.filter((s) => s.id !== id));

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("skills").delete().eq("id", id);
        if (error) throw error;
      }
      void bumpLastUpdated(new Date().toISOString());
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to delete skill:", err);
      setSkills(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const updateSubmission = async (updates: Partial<Submission>) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previous = submission;
    const timestamp = new Date().toISOString();

    const updated = { ...submission, ...updates, updated_at: timestamp } as Submission;
    setSubmission(updated);

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("submissions")
          .upsert({
            user_id: profile.id,
            ...updates,
            updated_at: timestamp,
          });

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update submission:", err);
      setSubmission(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previous = profile;
    const timestamp = new Date().toISOString();

    const updated = { ...profile, ...updates, updated_at: timestamp } as Profile;
    setProfile(updated);

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase
          .from("profiles")
          .update({ ...updates, updated_at: timestamp })
          .eq("id", profile.id);

        if (error) throw error;
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update profile:", err);
      setProfile(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const regenerateShareLink = async (): Promise<string | null> => {
    if (effectiveReadOnly) return null;
    const newToken = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const timestamp = new Date().toISOString();

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        await supabase
          .from("share_links")
          .update({ is_revoked: true })
          .eq("user_id", profile.id);

        const { data, error } = await supabase
          .from("share_links")
          .insert({
            user_id: profile.id,
            token: newToken,
            is_revoked: false,
          })
          .select()
          .single();

        if (error) throw error;
        setShareLink(data);
      } else {
        setShareLink({
          id: `link-${Date.now()}`,
          user_id: profile?.id || "demo-user",
          token: newToken,
          is_revoked: false,
          created_at: timestamp,
          updated_at: timestamp,
        });
      }
      return newToken;
    } catch (err) {
      console.error("Failed to regenerate share link:", err);
      return null;
    }
  };

  const revokeShareLink = async (): Promise<boolean> => {
    if (effectiveReadOnly) return false;
    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        await supabase
          .from("share_links")
          .update({ is_revoked: true })
          .eq("user_id", profile.id);
      }
      if (shareLink) {
        setShareLink({ ...shareLink, is_revoked: true });
      }
      return true;
    } catch (err) {
      console.error("Failed to revoke share link:", err);
      return false;
    }
  };

  const prepareLogout = useCallback(async () => {
    const activeUserId = profile?.id || getLastActiveUserId();
    if (!isProfessor && !isReadOnly && activeUserId) {
      if (typeof navigator === "undefined" || navigator.onLine) {
        await flushOfflineQueue(activeUserId);
      }
      // Clear cached snapshot so another user never sees it; queued offline mutations
      // remain safely scoped under activeUserId if still offline (never dropped).
      clearCachedSnapshot("learner", activeUserId);
    } else if (isProfessor) {
      clearCachedSnapshot("professor");
    }
    clearLastActiveUserId();
    // Note: skill_track_dev_mode is intentionally NEVER cleared on logout.
    await clearSwRuntimeCaches();
  }, [isProfessor, isReadOnly, profile?.id, flushOfflineQueue]);

  return (
    <SkillTrackContext.Provider
      value={{
        profile,
        weeks,
        skills,
        submission,
        shareLink,
        activities,
        loading,
        saveStatus,
        lastUpdated,
        activeWeek: effectiveActiveWeek,
        activeDay: effectiveActiveDay,
        isReadOnly: effectiveReadOnly,
        isProfessor,
        professorBlocked,
        refreshData: loadData,
        prepareLogout,
        setChecklistDay,
        advanceChecklistToNext,
        toggleProblemSolved,
        toggleDayCompleted,
        updateDayNotes,
        saveDayDraft,
        submitDaySolution,
        updateDayConcepts,
        addProblem,
        updateProblem,
        deleteProblem,
        addProject,
        updateProject,
        deleteProject,
        resetDayToDefault,
        addSkill,
        updateSkill,
        deleteSkill,
        updateSubmission,
        updateProfile,
        regenerateShareLink,
        revokeShareLink,
      }}
    >
      {children}
    </SkillTrackContext.Provider>
  );
}

export function useSkillTrack() {
  const context = useContext(SkillTrackContext);
  if (!context) {
    throw new Error("useSkillTrack must be used within a SkillTrackProvider");
  }
  return context;
}
