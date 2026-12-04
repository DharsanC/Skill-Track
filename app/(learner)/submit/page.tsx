"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { PlanDay, PlanWeek, WeeklyProject } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatTime } from "@/lib/utils";
import {
  CheckCircle2,
  Save,
  Send,
  FolderGit2,
  ChevronDown,
  ChevronRight,
  Check,
  Link as LinkIcon,
  Sparkles,
  Code2,
  Edit2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const SUBMITTED_SNAPSHOT_KEY = "skill_track_submitted_snapshots";

function readSubmittedSnapshot(dayId: string): { notes: string; url?: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SUBMITTED_SNAPSHOT_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { notes: string; url?: string }>;
    return map[dayId] || null;
  } catch {
    return null;
  }
}

function writeSubmittedSnapshot(dayId: string, snap: { notes: string; url?: string }): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SUBMITTED_SNAPSHOT_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { notes: string; url?: string }>) : {};
    map[dayId] = snap;
    window.localStorage.setItem(SUBMITTED_SNAPSHOT_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface DaySubmitCardProps {
  week: PlanWeek;
  day: PlanDay;
  isDay7?: boolean;
  isReadOnly: boolean;
  isHighlighted?: boolean;
  onDirtyChange: (dayId: string, dirty: boolean) => void;
}

function DaySubmitCard({
  week,
  day,
  isDay7 = false,
  isReadOnly,
  isHighlighted = false,
  onDirtyChange,
}: DaySubmitCardProps) {
  const { saveDayDraft, submitDaySolution } = useSkillTrack();
  const { success, error, toast } = useToast();

  const projects = week.projects || [];
  const primaryProject = projects[0];
  const savedNotes = day.notes || "";
  const savedUrl = isDay7 ? primaryProject?.github_url || "" : "";

  const [draftNotes, setDraftNotes] = useState(savedNotes);
  const [draftUrl, setDraftUrl] = useState(savedUrl);
  const [isEditing, setIsEditing] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [urlError, setUrlError] = useState("");
  const [submittedSnap, setSubmittedSnap] = useState<{ notes: string; url?: string } | null>(null);

  // Initialize submitted snapshot from localStorage or existing completed day
  useEffect(() => {
    const existing = readSubmittedSnapshot(day.id);
    if (existing) {
      setSubmittedSnap(existing);
    } else if (day.is_completed) {
      const initSnap = { notes: savedNotes, url: isDay7 ? savedUrl : undefined };
      writeSubmittedSnapshot(day.id, initSnap);
      setSubmittedSnap(initSnap);
    }
  }, [day.id, day.is_completed, isDay7, savedNotes, savedUrl]);

  // Keep drafts synced when saved values update externally (e.g. reload)
  useEffect(() => {
    if (!isEditing) {
      setDraftNotes(savedNotes);
      setDraftUrl(savedUrl);
    }
  }, [savedNotes, savedUrl, isEditing]);

  const hasUnsavedChanges =
    draftNotes !== savedNotes || (isDay7 && draftUrl !== savedUrl);

  useEffect(() => {
    onDirtyChange(day.id, hasUnsavedChanges);
    return () => onDirtyChange(day.id, false);
  }, [day.id, hasUnsavedChanges, onDirtyChange]);

  const hasSavedNotSubmitted =
    day.is_completed &&
    !hasUnsavedChanges &&
    submittedSnap !== null &&
    (submittedSnap.notes !== savedNotes ||
      (isDay7 && (submittedSnap.url || "") !== savedUrl));

  const showEditor = !isReadOnly && (!day.is_completed || isEditing);

  const handleSave = async () => {
    if (isReadOnly) return;
    if (isDay7 && draftUrl.trim() && !isValidHttpUrl(draftUrl.trim())) {
      setUrlError("Please enter a valid URL starting with http:// or https://");
      return;
    }
    setUrlError("");
    setSavingDraft(true);
    setJustSaved(false);
    setStatusMessage("");

    const ok = await saveDayDraft(
      day.id,
      draftNotes,
      isDay7 && primaryProject
        ? { projectId: primaryProject.id, url: draftUrl.trim() }
        : undefined
    );
    setSavingDraft(false);
    if (ok) {
      setJustSaved(true);
      success("Saved", `Week ${week.week_number} · Day ${day.day_number} draft saved.`);
    } else {
      error("Failed to save draft");
    }
  };

  const handleSubmit = async () => {
    if (isReadOnly || hasUnsavedChanges) return;
    setSubmitting(true);
    setStatusMessage("");

    const res = await submitDaySolution(day.id, week.week_number, day.day_number);
    setSubmitting(false);

    if (!res.ok) {
      error(res.error || "Failed to submit solution");
      if (res.error) setStatusMessage(res.error);
      return;
    }

    const newSnap = { notes: savedNotes, url: isDay7 ? savedUrl : undefined };
    writeSubmittedSnapshot(day.id, newSnap);
    setSubmittedSnap(newSnap);
    setIsEditing(false);
    setJustSaved(false);

    if (res.completed) {
      setStatusMessage("Submitted and marked Completed.");
      success("Submitted!", `Week ${week.week_number} · Day ${day.day_number} marked Completed.`);
    } else {
      const msg = "Day marked as incomplete: no saved solution.";
      setStatusMessage(msg);
      toast(msg, { type: "info" });
    }
  };

  const handleCancelEdit = () => {
    setDraftNotes(savedNotes);
    setDraftUrl(savedUrl);
    setUrlError("");
    setIsEditing(false);
  };

  const problems = day.problems || [];

  return (
    <div
      id={`submit-week-${week.week_number}-day-${day.day_number}`}
      className={`p-5 space-y-4 transition-colors duration-300 ${
        isHighlighted
          ? "ring-2 ring-inset ring-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/30"
          : isDay7
          ? "bg-[var(--accent-primary-soft)]/20"
          : ""
      }`}
    >
      {/* Day Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`text-[13px] font-mono tabular-nums font-bold ${
              isDay7 ? "text-[var(--accent-primary)]" : "text-[var(--text-primary)]"
            }`}
          >
            Day {day.day_number}
          </span>
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            {isDay7 ? "Weekly Synthesis" : day.title}
          </span>
        </div>
        <Badge variant={day.is_completed ? "success" : "secondary"}>
          {day.is_completed ? "Completed" : "Incomplete"}
        </Badge>
      </div>

      {/* 1. Concept (read-only from Calendar) */}
      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" strokeWidth={2} />
          Concept
        </span>
        {day.concepts ? (
          <p className="text-[13px] leading-[1.55] text-[var(--text-primary)] max-w-[65ch]">
            {day.concepts}
          </p>
        ) : (
          <p className="text-[13px] text-[var(--text-muted)]">
            No concept defined for this day.
          </p>
        )}
      </div>

      {/* 2. Problems / Tasks (read-only from Calendar) */}
      {isDay7 ? (
        <div className="space-y-2">
          <span className="text-[12px] font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <FolderGit2 className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            Tasks / Projects ({projects.length})
          </span>
          {projects.length === 0 ? (
            <p className="text-[13px] text-[var(--text-muted)]">
              No tasks or projects listed for Day 7.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {projects.map((proj, idx) => (
                <li
                  key={proj.id}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-semibold text-[var(--text-primary)] block">
                      Task {idx + 1}: {proj.title}
                    </span>
                    {proj.description && (
                      <span className="text-[12px] text-[var(--text-secondary)] block">
                        {proj.description}
                      </span>
                    )}
                  </div>
                  <Badge variant={proj.is_completed ? "success" : "secondary"} className="shrink-0">
                    {proj.is_completed ? "Completed" : "Pending"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <span className="text-[12px] font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            Problems ({problems.length})
          </span>
          {problems.length === 0 ? (
            <p className="text-[13px] text-[var(--text-muted)]">
              No problems listed for this day.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {problems.map((prob, idx) => (
                <li
                  key={prob.id}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-semibold text-[var(--text-primary)] block">
                      Problem {idx + 1}: {prob.title}
                    </span>
                    {prob.scenario && (
                      <span className="text-[12px] text-[var(--text-secondary)] block">
                        {prob.scenario}
                      </span>
                    )}
                  </div>
                  <Badge variant={prob.is_solved ? "success" : "secondary"} className="shrink-0">
                    {prob.is_solved ? "Solved" : "Pending"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 3. Day 7 URL field */}
      {isDay7 && (
        <div className="space-y-1.5">
          <label
            htmlFor={`url-week-${week.week_number}`}
            className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
          >
            <LinkIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
            Project / Repository URL
          </label>
          {showEditor ? (
            <>
              <Input
                id={`url-week-${week.week_number}`}
                type="url"
                placeholder="https://github.com/username/project"
                value={draftUrl}
                onChange={(e) => {
                  setDraftUrl(e.target.value);
                  if (urlError) setUrlError("");
                  if (justSaved) setJustSaved(false);
                }}
                disabled={!primaryProject}
              />
              {urlError && (
                <p className="text-[12px] font-medium text-[var(--status-danger)]">
                  {urlError}
                </p>
              )}
            </>
          ) : (
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[13px] font-mono break-all">
              {savedUrl.trim() ? (
                <a
                  href={savedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--accent-primary)] hover:underline"
                >
                  {savedUrl}
                </a>
              ) : (
                <span className="text-[var(--text-muted)]">No URL saved.</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. Solution Area */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`solution-week-${week.week_number}-day-${day.day_number}`}
            className="text-[12px] font-semibold text-[var(--text-primary)]"
          >
            Solution {isDay7 ? "(optional if URL provided)" : ""}
          </label>

          <div className="flex items-center gap-3 text-[12px]">
            {!isReadOnly && hasUnsavedChanges && (
              <span className="font-medium text-[var(--status-warning)]">
                Unsaved changes
              </span>
            )}
            {!isReadOnly && justSaved && !hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1 font-medium text-[var(--status-success)]">
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                Saved
              </span>
            )}
            {!isReadOnly && hasSavedNotSubmitted && (
              <span className="font-medium text-[var(--status-warning)]">
                Saved changes not submitted yet
              </span>
            )}
          </div>
        </div>

        {showEditor ? (
          <Textarea
            id={`solution-week-${week.week_number}-day-${day.day_number}`}
            placeholder={
              isDay7
                ? "Describe your synthesis project implementation, architecture, and results..."
                : "Write your solution, approach, or code notes..."
            }
            value={draftNotes}
            onChange={(e) => {
              setDraftNotes(e.target.value);
              if (justSaved) setJustSaved(false);
              if (statusMessage) setStatusMessage("");
            }}
            className="resize-y"
          />
        ) : (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] leading-[1.6] text-[var(--text-primary)] whitespace-pre-wrap">
            {savedNotes.trim() ? (
              savedNotes
            ) : (
              <span className="text-[var(--text-muted)]">
                {isReadOnly ? "No solution submitted for this day." : "No saved solution."}
              </span>
            )}
          </div>
        )}

        {!isReadOnly && hasUnsavedChanges && (
          <p className="text-[12px] text-[var(--text-secondary)]">
            Save your changes first, then submit.
          </p>
        )}

        {statusMessage && (
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            {statusMessage}
          </p>
        )}

        {/* Action Buttons (Learner Only) */}
        {!isReadOnly && (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {day.is_completed && !isEditing ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="min-h-[44px]"
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                  Edit
                </Button>
                {hasSavedNotSubmitted && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSubmit}
                    isLoading={submitting}
                    className="min-h-[44px]"
                  >
                    <Send className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                    Submit Solutions
                  </Button>
                )}
              </>
            ) : (
              <>
                {day.is_completed && isEditing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelEdit}
                    className="min-h-[44px]"
                  >
                    <X className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                    Cancel
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSave}
                  isLoading={savingDraft}
                  className="min-h-[44px]"
                >
                  <Save className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                  Save
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSubmit}
                  disabled={hasUnsavedChanges || savingDraft}
                  isLoading={submitting}
                  className="min-h-[44px]"
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                  Submit Solutions
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SubmitContent() {
  const searchParams = useSearchParams();
  const weekParam = Number(searchParams.get("week")) || 0;
  const dayParam = Number(searchParams.get("day")) || 0;

  const { weeks, submission, isReadOnly } = useSkillTrack();

  const [openWeekNum, setOpenWeekNum] = useState<number | null>(
    weekParam >= 1 && weekParam <= 12 ? weekParam : null
  );
  const [highlightedTarget, setHighlightedTarget] = useState<{ week: number; day: number } | null>(
    weekParam >= 1 && weekParam <= 12 && dayParam >= 1 && dayParam <= 7
      ? { week: weekParam, day: dayParam }
      : null
  );
  const [dirtyMap, setDirtyMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (weekParam >= 1 && weekParam <= 12) {
      setOpenWeekNum(weekParam);
      if (dayParam >= 1 && dayParam <= 7) {
        setHighlightedTarget({ week: weekParam, day: dayParam });
        const timer = setTimeout(() => {
          const el = document.getElementById(`submit-week-${weekParam}-day-${dayParam}`);
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [weekParam, dayParam]);

  const handleDirtyChange = React.useCallback((dayId: string, dirty: boolean) => {
    setDirtyMap((prev) => {
      if (Boolean(prev[dayId]) === dirty) return prev;
      return { ...prev, [dayId]: dirty };
    });
  }, []);

  const anyUnsaved = Object.values(dirtyMap).some(Boolean);

  useEffect(() => {
    if (!anyUnsaved || isReadOnly) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [anyUnsaved, isReadOnly]);

  const allProjects: WeeklyProject[] = weeks.flatMap((w) => w.projects || []);
  const completedProjectsCount = allProjects.filter((p) => p.is_completed).length;

  const toggleWeekAccordion = (weekNumber: number) => {
    setOpenWeekNum((prev) => (prev === weekNumber ? null : weekNumber));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Submission & Deliverables" isReadOnly={isReadOnly} />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Heading */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <div className="space-y-2 max-w-[65ch]">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                {submission?.status === "submitted"
                  ? "Official Submission: Submitted"
                  : submission
                  ? "Status: Draft in Progress"
                  : "Not Initialized"}
              </Badge>
              {submission?.submitted_at && (
                <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                  Submitted {formatDate(submission.submitted_at)} at {formatTime(submission.submitted_at)}
                </span>
              )}
            </div>
            <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
              Portfolio &amp; Deliverables
            </h1>
            <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">
              Save drafts as you work, then click Submit Solutions to mark a day Completed.
            </p>
          </div>
        </section>

        {/* Completed Tasks Overview */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Completed Tasks"
            value={`${completedProjectsCount}/${allProjects.length || 36}`}
            subtitle="Weekly synthesis projects"
            progressValue={allProjects.length ? (completedProjectsCount / allProjects.length) * 100 : 0}
            icon={CheckCircle2}
          />
        </section>

        {/* Week 1 to Week 12 Accordions (All Closed by Default unless deep-linked) */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
              Weekly Submissions (Weeks 1 to 12)
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5 max-w-[65ch]">
              Open a week to view its concepts and problems/tasks from Calendar and save or submit your solutions.
            </p>
          </div>

          {weeks.length === 0 ? (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-1.5 shadow-sm">
              <p className="text-[15px] font-bold text-[var(--text-primary)]">No weekly submissions loaded</p>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Sign in with a seeded learner account to submit solutions for Weeks 1 to 12.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {weeks.map((week) => {
                const isOpen = openWeekNum === week.week_number;
                const dailyDays = (week.days || []).filter(
                  (d) => d.day_number >= 1 && d.day_number <= 6
                );
                const day7 = (week.days || []).find((d) => d.day_number === 7);
                const completedDaysInWeek = (week.days || []).filter((d) => d.is_completed).length;
                const totalDaysInWeek = (week.days || []).length || 7;
                const panelId = `submit-week-panel-${week.week_number}`;

                return (
                  <div
                    key={week.id || week.week_number}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleWeekAccordion(week.week_number)}
                      className="w-full min-h-[56px] px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-subtle)]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-[var(--accent-primary)] shrink-0" strokeWidth={2} />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" strokeWidth={2} />
                        )}
                        <span className="font-mono tabular-nums font-bold text-[12px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-primary)] shrink-0">
                          W{week.week_number.toString().padStart(2, "0")}
                        </span>
                        <span className="text-[15px] font-bold text-[var(--text-primary)] truncate">
                          {week.title}
                        </span>
                      </div>

                      <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-secondary)] shrink-0">
                        {completedDaysInWeek}/{totalDaysInWeek} Days
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]"
                      >
                        {dailyDays.map((day) => (
                          <DaySubmitCard
                            key={day.id}
                            week={week}
                            day={day}
                            isReadOnly={isReadOnly}
                            isHighlighted={
                              highlightedTarget?.week === week.week_number &&
                              highlightedTarget?.day === day.day_number
                            }
                            onDirtyChange={handleDirtyChange}
                          />
                        ))}

                        {day7 && (
                          <DaySubmitCard
                            key={day7.id}
                            week={week}
                            day={day7}
                            isDay7={true}
                            isReadOnly={isReadOnly}
                            isHighlighted={
                              highlightedTarget?.week === week.week_number &&
                              highlightedTarget?.day === 7
                            }
                            onDirtyChange={handleDirtyChange}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function SubmitPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[15px] text-[var(--text-secondary)]">
          Loading submissions...
        </div>
      }
    >
      <SubmitContent />
    </Suspense>
  );
}
