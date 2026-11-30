"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Profile,
  PlanWeek,
  Skill,
  EvidenceItem,
  Submission,
  ShareLink,
  ActivityLogItem,
  WeeklyProject,
} from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import seedData from "@/lib/seed/seed_data.json";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

interface SkillTrackContextType {
  profile: Profile | null;
  weeks: PlanWeek[];
  skills: Skill[];
  evidence: EvidenceItem[];
  submission: Submission | null;
  shareLink: ShareLink | null;
  activities: ActivityLogItem[];
  loading: boolean;
  saveStatus: "idle" | "saving" | "saved" | "error";
  lastError: string | null;
  lastUpdated: string;
  isReadOnly: boolean;
  refreshData: () => Promise<void>;
  toggleProblemSolved: (problemId: string, isSolved: boolean, solutionNotes?: string) => Promise<boolean>;
  toggleDayCompleted: (dayId: string, isCompleted: boolean) => Promise<boolean>;
  updateDayNotes: (dayId: string, notes: string) => Promise<boolean>;
  updateProject: (projectId: string, updates: Partial<WeeklyProject>) => Promise<boolean>;
  addSkill: (skill: Omit<Skill, "id" | "user_id" | "created_at" | "updated_at">) => Promise<boolean>;
  updateSkill: (id: string, updates: Partial<Skill>) => Promise<boolean>;
  deleteSkill: (id: string) => Promise<boolean>;
  addEvidence: (item: Omit<EvidenceItem, "id" | "user_id" | "created_at" | "updated_at">) => Promise<boolean>;
  deleteEvidence: (id: string) => Promise<boolean>;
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
    evidence: EvidenceItem[];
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
  const [evidence, setEvidence] = useState<EvidenceItem[]>(initialData?.evidence || []);
  const [submission, setSubmission] = useState<Submission | null>(initialData?.submission || null);
  const [shareLink, setShareLink] = useState<ShareLink | null>(initialData?.shareLink || null);
  const [activities, setActivities] = useState<ActivityLogItem[]>(initialData?.activities || []);
  
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toISOString());

  const supabase = createClient();

  const loadData = useCallback(async () => {
    if (isReadOnly && initialData) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Fallback demo user for local development if not logged in
        initializeLocalDemoState();
        setLoading(false);
        return;
      }

      // Fetch Profile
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

      // Fetch Weeks with Days, Problems, Projects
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
        // Sort nested days and problems
        const sortedWeeks = weeksData.map((w: any) => ({
          ...w,
          days: (w.days || []).sort((a: any, b: any) => a.day_number - b.day_number).map((d: any) => ({
            ...d,
            problems: (d.problems || []).sort((a: any, b: any) => a.problem_number - b.problem_number)
          })),
          projects: (w.projects || []).sort((a: any, b: any) => a.project_number - b.project_number)
        }));
        setWeeks(sortedWeeks);
      } else {
        // If user has no plan seeded in database yet, initialize from seed data
        initializeLocalDemoState(user.id, user.email);
      }

      // Fetch Skills
      const { data: skillsData } = await supabase
        .from("skills")
        .select("*")
        .eq("user_id", user.id)
        .order("category", { ascending: true });

      if (skillsData) setSkills(skillsData);

      // Fetch Evidence
      const { data: evidenceData } = await supabase
        .from("evidence")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (evidenceData) setEvidence(evidenceData);

      // Fetch Submission
      const { data: subData } = await supabase
        .from("submissions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (subData) setSubmission(subData);

      // Fetch Share link
      const { data: linkData } = await supabase
        .from("share_links")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (linkData) setShareLink(linkData);

      // Fetch Activities
      const { data: actsData } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);

      if (actsData) setActivities(actsData);

    } catch (err) {
      console.error("Error loading Skill Track data:", err);
      initializeLocalDemoState();
    } finally {
      setLoading(false);
    }
  }, [supabase, isReadOnly, initialData]);

  function initializeLocalDemoState(userId = "learner-user-id", email = "learner@example.com") {
    const demoProfile: Profile = {
      id: userId,
      name: "Alex Vance",
      email: email,
      goal: "AI Engineer",
      start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      mentor_name: "Dr. Sarah Chen",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setProfile(demoProfile);

    // Map seed weeks into interactive user plan structure
    const mappedWeeks: PlanWeek[] = seedData.weeks.map((w: any) => ({
      id: `w-${w.week_number}`,
      user_id: userId,
      week_number: w.week_number,
      title: w.title,
      weekly_goal: w.weekly_goal,
      weekly_outcome: w.weekly_outcome,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      days: w.days.map((d: any) => ({
        id: `d-${w.week_number}-${d.day_number}`,
        user_id: userId,
        week_id: `w-${w.week_number}`,
        week_number: w.week_number,
        day_number: d.day_number,
        title: d.title,
        concepts: d.concepts,
        checklist: d.checklist || [],
        notes: "",
        is_completed: w.week_number === 1 && d.day_number <= 4, // sample completed for demonstration
        completed_at: w.week_number === 1 && d.day_number <= 4 ? new Date().toISOString() : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        problems: (d.problems || []).map((p: any) => ({
          id: `p-${w.week_number}-${d.day_number}-${p.problem_number}`,
          user_id: userId,
          day_id: `d-${w.week_number}-${d.day_number}`,
          week_number: w.week_number,
          day_number: d.day_number,
          problem_number: p.problem_number,
          title: p.title,
          scenario: p.scenario,
          complete_when: p.complete_when,
          is_solved: w.week_number === 1 && d.day_number <= 4,
          solution_notes: w.week_number === 1 && d.day_number <= 4 ? "Implemented solution and tested edge cases." : "",
          solved_at: w.week_number === 1 && d.day_number <= 4 ? new Date().toISOString() : null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }))
      })),
      projects: w.projects.map((pr: any) => ({
        id: `proj-${w.week_number}-${pr.project_number}`,
        user_id: userId,
        week_id: `w-${w.week_number}`,
        week_number: w.week_number,
        project_number: pr.project_number,
        title: pr.title,
        description: pr.description,
        is_completed: false,
        github_url: "",
        deployed_url: "",
        notes: "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }))
    }));
    setWeeks(mappedWeeks);

    // Map seed skills
    const mappedSkills: Skill[] = seedData.skills.map((s: any, idx: number) => ({
      id: `skill-${idx + 1}`,
      user_id: userId,
      name: s.name,
      category: s.category,
      level: s.level as any,
      status: idx < 3 ? "Completed" : idx < 7 ? "In Progress" : "Not Started",
      notes: s.notes || "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
    setSkills(mappedSkills);

    setSubmission({
      id: "sub-1",
      user_id: userId,
      status: "draft",
      chosen_skills_note: "Focusing heavily on Python, Math foundations, PyTorch, and RAG pipelines.",
      plan_note: "Targeting 20 hours per week with daily hands-on implementation.",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    setShareLink({
      id: "link-1",
      user_id: userId,
      token: "demo-share-token-12345",
      is_revoked: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    setActivities([
      {
        id: "act-1",
        user_id: userId,
        action_type: "completed",
        entity_type: "problem",
        description: "Solved 'Shift Attendance Counter' (Week 1 Day 4)",
        created_at: new Date().toISOString(),
      },
      {
        id: "act-2",
        user_id: userId,
        action_type: "completed",
        entity_type: "day",
        description: "Marked Day 3: Conditions and Decisions completed",
        created_at: new Date(Date.now() - 86400000).toISOString(),
      }
    ]);
  }

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Actions
  const toggleProblemSolved = async (problemId: string, isSolved: boolean, solutionNotes?: string) => {
    if (isReadOnly) return false;
    setSaveStatus("saving");

    // Optimistic UI update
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
      setLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update problem:", err);
      setWeeks(previousWeeks); // rollback
      setSaveStatus("error");
      return false;
    }
  };

  const toggleDayCompleted = async (dayId: string, isCompleted: boolean) => {
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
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
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to save day notes:", err);
      setSaveStatus("error");
      return false;
    }
  };

  const updateProject = async (projectId: string, updates: Partial<WeeklyProject>) => {
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to update project:", err);
      setWeeks(previousWeeks);
      setSaveStatus("error");
      return false;
    }
  };

  const addSkill = async (newSkill: Omit<Skill, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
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
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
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
    if (isReadOnly) return false;
    setSaveStatus("saving");
    const previous = [...skills];
    setSkills((prev) => prev.filter((s) => s.id !== id));

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("skills").delete().eq("id", id);
        if (error) throw error;
      }
      setLastUpdated(new Date().toISOString());
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to delete skill:", err);
      setSkills(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const addEvidence = async (item: Omit<EvidenceItem, "id" | "user_id" | "created_at" | "updated_at">) => {
    if (isReadOnly) return false;
    setSaveStatus("saving");
    setLastError(null);
    const timestamp = new Date().toISOString();
    const tempId = `ev-${Date.now()}`;
    const sanitizedSkillId = isUuid(item.skill_id) ? item.skill_id : null;
    const sanitizedProjectId = isUuid(item.project_id) ? item.project_id : null;

    const newEv: EvidenceItem = {
      ...item,
      skill_id: sanitizedSkillId,
      project_id: sanitizedProjectId,
      solution_approach: item.solution_approach ?? "",
      code_snippet: item.code_snippet ?? "",
      external_link: item.external_link ?? "",
      screenshot_url: item.screenshot_url ?? "",
      date: item.date || timestamp.split("T")[0],
      id: tempId,
      user_id: profile?.id || "demo-user",
      created_at: timestamp,
      updated_at: timestamp,
    };

    setEvidence((prev) => [newEv, ...prev]);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const targetUserId = user?.id || (profile?.id && !profile.id.startsWith("learner-") ? profile.id : null);

      if (targetUserId) {
        const payload = {
          user_id: targetUserId,
          title: item.title,
          problem_statement: item.problem_statement,
          solution_approach: item.solution_approach ?? "",
          code_snippet: item.code_snippet ?? "",
          external_link: item.external_link ?? "",
          skill_id: sanitizedSkillId,
          week_number: item.week_number ?? null,
          day_number: item.day_number ?? null,
          project_id: sanitizedProjectId,
          screenshot_url: item.screenshot_url ?? "",
          date: item.date || timestamp.split("T")[0],
        };

        let { data, error } = await supabase
          .from("evidence")
          .insert(payload)
          .select()
          .single();

        if (error && (error.code === "23503" || error.message?.includes("profiles"))) {
          // Ensure profile row exists, then retry once
          await supabase.from("profiles").upsert(
            {
              id: targetUserId,
              name: (user?.user_metadata?.name as string) || user?.email?.split("@")[0] || "Learner",
              email: user?.email || "",
            },
            { onConflict: "id" }
          );
          const retry = await supabase
            .from("evidence")
            .insert(payload)
            .select()
            .single();
          data = retry.data;
          error = retry.error;
        }

        if (error) throw error;
        if (data) {
          setEvidence((prev) => prev.map((e) => (e.id === tempId ? data : e)));
        }
      }
      setLastUpdated(timestamp);
      setSaveStatus("saved");
      return true;
    } catch (err: any) {
      console.error("Failed to add evidence:", err);
      setLastError(err?.message || "Failed to save evidence");
      setEvidence((prev) => prev.filter((e) => e.id !== tempId));
      setSaveStatus("error");
      return false;
    }
  };

  const deleteEvidence = async (id: string) => {
    if (isReadOnly) return false;
    setSaveStatus("saving");
    const previous = [...evidence];
    setEvidence((prev) => prev.filter((e) => e.id !== id));

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        const { error } = await supabase.from("evidence").delete().eq("id", id);
        if (error) throw error;
      }
      setLastUpdated(new Date().toISOString());
      setSaveStatus("saved");
      return true;
    } catch (err) {
      console.error("Failed to delete evidence:", err);
      setEvidence(previous);
      setSaveStatus("error");
      return false;
    }
  };

  const updateSubmission = async (updates: Partial<Submission>) => {
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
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
    if (isReadOnly) return false;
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
      setLastUpdated(timestamp);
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
    if (isReadOnly) return null;
    const newToken = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const timestamp = new Date().toISOString();

    try {
      if (profile?.id && !profile.id.startsWith("learner-")) {
        // Revoke old tokens
        await supabase
          .from("share_links")
          .update({ is_revoked: true })
          .eq("user_id", profile.id);

        // Insert new token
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
    if (isReadOnly) return false;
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
        evidence,
        submission,
        shareLink,
        activities,
        loading,
        saveStatus,
        lastError,
        lastUpdated,
        isReadOnly,
        refreshData: loadData,
        toggleProblemSolved,
        toggleDayCompleted,
        updateDayNotes,
        updateProject,
        addSkill,
        updateSkill,
        deleteSkill,
        addEvidence,
        deleteEvidence,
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
