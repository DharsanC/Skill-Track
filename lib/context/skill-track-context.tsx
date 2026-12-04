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
  refreshData: () => Promise<void>;
  setChecklistDay: (week: number, day: number) => Promise<{ ok: boolean; error?: string }>;
  toggleProblemSolved: (problemId: string, isSolved: boolean, solutionNotes?: string) => Promise<boolean>;
  toggleDayCompleted: (dayId: string, isCompleted: boolean) => Promise<boolean>;
  updateDayNotes: (dayId: string, notes: string) => Promise<boolean>;
  saveAllSolutions: (
    dayNotesUpdates: Array<{ dayId: string; notes: string }>,
    projectUrlUpdates: Array<{ projectId: string; github_url: string }>
  ) => Promise<boolean>;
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

  const loadData = useCallback(async () => {
    if (isReadOnly && initialData) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        try {
          const profRes = await fetch("/api/professor/data", { cache: "no-store" });
          if (profRes.status === 403) {
            const errData = await profRes.json().catch(() => ({}));
            if (errData?.developmentMode && typeof window !== "undefined") {
              window.location.href = "/login?dev_mode=1";
              return;
            }
          }
          if (profRes.ok) {
            const profData = await profRes.json();
            if (profData?.isProfessor) {
              setIsProfessor(true);
              setProfile(profData.profile || null);
              setWeeks(profData.weeks || []);
              setSkills([]);
              setSubmission(profData.submission || null);
              setShareLink(null);
              setActivities(profData.activities || []);
              setActiveWeek(Number(profData.activeWeek) || 1);
              setActiveDay(Number(profData.activeDay) || 1);
              setLastUpdated(
                profData.lastUpdatedAt || profData.profile?.updated_at || new Date().toISOString()
              );
              setLoading(false);
              return;
            }
          }
        } catch {
          // Not a professor session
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
    } finally {
      setLoading(false);
    }
  }, [supabase, isReadOnly, initialData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Light polling (30s) and window focus refresh for Professor view so it stays synced with Learner & Dev Mode
  useEffect(() => {
    if (!isProfessor) return;

    const refreshProfessor = async () => {
      try {
        const res = await fetch("/api/professor/data", { cache: "no-store" });
        if (res.status === 403) {
          const errData = await res.json().catch(() => ({}));
          if (errData?.developmentMode && typeof window !== "undefined") {
            window.location.href = "/login?dev_mode=1";
          }
          return;
        }
        if (res.ok) {
          const profData = await res.json();
          if (profData?.isProfessor) {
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

    const interval = setInterval(refreshProfessor, 30000);
    const onFocus = () => refreshProfessor();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [isProfessor]);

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
    } catch {
      setSaveStatus("error");
      return { ok: false, error: "Failed to save checklist selection." };
    }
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
      console.error("Failed to save day notes:", err);
      setSaveStatus("error");
      return false;
    }
  };

  const saveAllSolutions = async (
    dayNotesUpdates: Array<{ dayId: string; notes: string }>,
    projectUrlUpdates: Array<{ projectId: string; github_url: string }>
  ) => {
    if (effectiveReadOnly) return false;
    setSaveStatus("saving");
    const previousWeeks = [...weeks];
    const timestamp = new Date().toISOString();

    const notesMap = new Map(dayNotesUpdates.map((u) => [u.dayId, u.notes]));
    const urlMap = new Map(projectUrlUpdates.map((u) => [u.projectId, u.github_url]));

    setWeeks((prev) =>
      prev.map((w) => ({
        ...w,
        days: (w.days || []).map((d) =>
          notesMap.has(d.id)
            ? { ...d, notes: notesMap.get(d.id)!, updated_at: timestamp }
            : d
        ),
        projects: (w.projects || []).map((pr) =>
          urlMap.has(pr.id)
            ? { ...pr, github_url: urlMap.get(pr.id)!, updated_at: timestamp }
            : pr
        ),
      }))
    );

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        for (const item of dayNotesUpdates) {
          const { error } = await supabase
            .from("plan_days")
            .update({ notes: item.notes, updated_at: timestamp })
            .eq("id", item.dayId);
          if (error) throw error;
        }
        for (const item of projectUrlUpdates) {
          const { error } = await supabase
            .from("weekly_projects")
            .update({ github_url: item.github_url, updated_at: timestamp })
            .eq("id", item.projectId);
          if (error) throw error;
        }
      }
      void bumpLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to save solutions:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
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
        activeWeek,
        activeDay,
        isReadOnly: effectiveReadOnly,
        isProfessor,
        refreshData: loadData,
        setChecklistDay,
        toggleProblemSolved,
        toggleDayCompleted,
        updateDayNotes,
        saveAllSolutions,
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
