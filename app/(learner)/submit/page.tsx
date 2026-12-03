"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { PlanDay, PlanWeek, WeeklyProject } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatTime } from "@/lib/utils";
import {
  Send,
  CheckCircle2,
  Save,
  Undo2,
  FolderGit2,
  ChevronDown,
  ChevronRight,
  Check,
  Link as LinkIcon,
  Sparkles,
  Code2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface Day1To6SubmitCardProps {
  day: PlanDay;
  isReadOnly: boolean;
  onSaveSolution: (dayId: string, text: string) => Promise<boolean>;
}

function Day1To6SubmitCard({ day, isReadOnly, onSaveSolution }: Day1To6SubmitCardProps) {
  const [solution, setSolution] = useState(day.notes || "");
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setSolution(day.notes || "");
  }, [day.notes]);

  const handleSave = async () => {
    if (isReadOnly) return;
    setSaving(true);
    setSavedFlag(false);
    const ok = await onSaveSolution(day.id, solution);
    setSaving(false);
    if (ok) {
      setSavedFlag(true);
    }
  };

  const problems = day.problems || [];

  return (
    <div className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-mono tabular-nums font-bold text-[var(--text-primary)]">
            Day {day.day_number}
          </span>
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            {day.title}
          </span>
        </div>
        <Badge variant={day.is_completed ? "success" : "secondary"}>
          {day.is_completed ? "Completed" : "In Progress"}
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

      {/* 2. Problems (read-only from Calendar) */}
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

      {/* 3. Solution Textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`solution-day-${day.id}`}
            className="text-[12px] font-semibold text-[var(--text-primary)]"
          >
            Solution
          </label>
          {savedFlag && (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--status-success)]">
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              Saved
            </span>
          )}
        </div>
        <Textarea
          id={`solution-day-${day.id}`}
          placeholder={
            isReadOnly
              ? "No solution submitted for this day."
              : "Write your solution, approach, or code notes..."
          }
          value={solution}
          onChange={(e) => {
            setSolution(e.target.value);
            if (savedFlag) setSavedFlag(false);
          }}
          disabled={isReadOnly}
          className="resize-y"
        />
        {!isReadOnly && (
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              isLoading={saving}
              className="min-h-[44px]"
            >
              <Save className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
              Save Solution
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface Day7SubmitCardProps {
  week: PlanWeek;
  day7: PlanDay | undefined;
  isReadOnly: boolean;
  onSaveSolution: (dayId: string, text: string) => Promise<boolean>;
  onSaveProjectUrl: (projectId: string, url: string) => Promise<boolean>;
}

function Day7SubmitCard({
  week,
  day7,
  isReadOnly,
  onSaveSolution,
  onSaveProjectUrl,
}: Day7SubmitCardProps) {
  const projects = week.projects || [];
  const primaryProject = projects[0];
  const initialUrl = primaryProject?.github_url || "";

  const [url, setUrl] = useState(initialUrl);
  const [urlError, setUrlError] = useState("");
  const [solution, setSolution] = useState(day7?.notes || "");
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setUrl(primaryProject?.github_url || "");
  }, [primaryProject?.github_url]);

  useEffect(() => {
    setSolution(day7?.notes || "");
  }, [day7?.notes]);

  const handleSaveDay7 = async () => {
    if (isReadOnly) return;
    const trimmedUrl = url.trim();
    if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
      setUrlError("Please enter a valid URL starting with http:// or https://");
      return;
    }
    setUrlError("");
    setSaving(true);
    setSavedFlag(false);

    let ok = true;
    if (primaryProject) {
      const urlOk = await onSaveProjectUrl(primaryProject.id, trimmedUrl);
      if (!urlOk) ok = false;
    }
    if (day7) {
      const solOk = await onSaveSolution(day7.id, solution);
      if (!solOk) ok = false;
    }

    setSaving(false);
    if (ok) {
      setSavedFlag(true);
    }
  };

  return (
    <div className="p-5 space-y-4 bg-[var(--accent-primary-soft)]/25">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-mono tabular-nums font-bold text-[var(--accent-primary)]">
            Day 7
          </span>
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            Weekly Synthesis
          </span>
        </div>
        {day7 && (
          <Badge variant={day7.is_completed ? "success" : "secondary"}>
            {day7.is_completed ? "Completed" : "In Progress"}
          </Badge>
        )}
      </div>

      {/* 1. Concept (read-only from Calendar) */}
      <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" strokeWidth={2} />
          Concept
        </span>
        {day7?.concepts ? (
          <p className="text-[13px] leading-[1.55] text-[var(--text-primary)] max-w-[65ch]">
            {day7.concepts}
          </p>
        ) : (
          <p className="text-[13px] text-[var(--text-muted)]">
            No concept defined for Day 7.
          </p>
        )}
      </div>

      {/* 2. Tasks / Projects (read-only from Calendar) */}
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
                  {proj.is_completed ? "Completed" : "In Progress"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 3. URL Input (Day 7 only) */}
      <div className="space-y-1.5">
        <label
          htmlFor={`url-week-${week.week_number}`}
          className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
        >
          <LinkIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
          Project / Repository URL
        </label>
        <Input
          id={`url-week-${week.week_number}`}
          type="url"
          placeholder="https://github.com/username/project"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (urlError) setUrlError("");
            if (savedFlag) setSavedFlag(false);
          }}
          disabled={isReadOnly || !primaryProject}
        />
        {urlError && (
          <p className="text-[12px] font-medium text-[var(--status-danger)]">
            {urlError}
          </p>
        )}
      </div>

      {/* 4. Solution Textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`solution-week-${week.week_number}-day-7`}
            className="text-[12px] font-semibold text-[var(--text-primary)]"
          >
            Solution
          </label>
          {savedFlag && (
            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--status-success)]">
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              Saved
            </span>
          )}
        </div>
        <Textarea
          id={`solution-week-${week.week_number}-day-7`}
          placeholder={
            isReadOnly
              ? "No solution submitted for Day 7."
              : "Describe your synthesis project implementation, architecture, and results..."
          }
          value={solution}
          onChange={(e) => {
            setSolution(e.target.value);
            if (savedFlag) setSavedFlag(false);
          }}
          disabled={isReadOnly}
          className="resize-y"
        />
        {!isReadOnly && (
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={handleSaveDay7}
              isLoading={saving}
              className="min-h-[44px]"
            >
              <Save className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
              Save Day 7 Submission
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SubmitPage() {
  const {
    weeks,
    submission,
    updateSubmission,
    updateDayNotes,
    updateProject,
    isReadOnly,
  } = useSkillTrack();
  const { success, error } = useToast();

  // All weeks closed by default; single open accordion at a time
  const [openWeekNum, setOpenWeekNum] = useState<number | null>(null);

  const allProjects: WeeklyProject[] = weeks.flatMap((w) => w.projects || []);
  const completedProjectsCount = allProjects.filter((p) => p.is_completed).length;

  const handleToggleSubmissionStatus = async () => {
    if (isReadOnly) return;
    const newStatus = submission?.status === "submitted" ? "draft" : "submitted";
    const ok = await updateSubmission({
      status: newStatus,
      submitted_at: newStatus === "submitted" ? new Date().toISOString() : null,
    });
    if (ok) {
      success(
        newStatus === "submitted"
          ? "Plan officially submitted to mentor!"
          : "Status reverted to draft"
      );
    } else {
      error("Failed to update submission status");
    }
  };

  const handleSaveSolution = async (dayId: string, text: string) => {
    const ok = await updateDayNotes(dayId, text);
    if (ok) {
      success("Solution saved");
    } else {
      error("Failed to save solution");
    }
    return ok;
  };

  const handleSaveProjectUrl = async (projectId: string, url: string) => {
    const ok = await updateProject(projectId, { github_url: url });
    if (!ok) {
      error("Failed to save project URL");
    }
    return ok;
  };

  const toggleWeekAccordion = (weekNumber: number) => {
    setOpenWeekNum((prev) => (prev === weekNumber ? null : weekNumber));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Submission & Deliverables" isReadOnly={isReadOnly} />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Heading + Status Banner */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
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
              Submit daily problem solutions and Day 7 synthesis project links across Weeks 1 to 12.
            </p>
          </div>

          {!isReadOnly && (
            <div className="shrink-0">
              <Button
                variant={submission?.status === "submitted" ? "outline" : "default"}
                onClick={handleToggleSubmissionStatus}
                className="min-h-[44px]"
              >
                {submission?.status === "submitted" ? (
                  <>
                    <Undo2 className="h-4 w-4 mr-2" strokeWidth={1.75} /> Revert to Draft
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" strokeWidth={1.75} /> Submit to Mentor
                  </>
                )}
              </Button>
            </div>
          )}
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

        {/* Week 1 to Week 12 Accordions (All Closed by Default) */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
              Weekly Submissions (Weeks 1 to 12)
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5 max-w-[65ch]">
              Open a week to view its concepts and problems/tasks from Calendar and submit your solutions.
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
                        {(week.projects || []).filter((p) => p.is_completed).length} /{" "}
                        {(week.projects || []).length} Tasks
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]"
                      >
                        {dailyDays.map((day) => (
                          <Day1To6SubmitCard
                            key={day.id}
                            day={day}
                            isReadOnly={isReadOnly}
                            onSaveSolution={handleSaveSolution}
                          />
                        ))}

                        <Day7SubmitCard
                          week={week}
                          day7={day7}
                          isReadOnly={isReadOnly}
                          onSaveSolution={handleSaveSolution}
                          onSaveProjectUrl={handleSaveProjectUrl}
                        />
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
