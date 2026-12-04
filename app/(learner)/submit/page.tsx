"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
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
  FolderGit2,
  ChevronDown,
  ChevronRight,
  Check,
  Link as LinkIcon,
  Sparkles,
  Code2,
  AlertCircle,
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
  weekNumber: number;
  day: PlanDay;
  solutionValue: string;
  isReadOnly: boolean;
  isHighlighted?: boolean;
  onSolutionChange: (dayId: string, value: string) => void;
}

function Day1To6SubmitCard({
  weekNumber,
  day,
  solutionValue,
  isReadOnly,
  isHighlighted = false,
  onSolutionChange,
}: Day1To6SubmitCardProps) {
  const problems = day.problems || [];

  return (
    <div
      id={`submit-week-${weekNumber}-day-${day.day_number}`}
      className={`p-5 space-y-4 transition-colors duration-300 ${
        isHighlighted ? "ring-2 ring-inset ring-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/25" : ""
      }`}
    >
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

      {/* 3. Solution */}
      <div className="space-y-1.5">
        <label
          htmlFor={`solution-day-${day.id}`}
          className="text-[12px] font-semibold text-[var(--text-primary)] block"
        >
          Solution
        </label>
        {isReadOnly ? (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] leading-[1.6] text-[var(--text-primary)] whitespace-pre-wrap">
            {solutionValue.trim() ? (
              solutionValue
            ) : (
              <span className="text-[var(--text-muted)]">No solution submitted for this day.</span>
            )}
          </div>
        ) : (
          <Textarea
            id={`solution-day-${day.id}`}
            placeholder="Write your solution, approach, or code notes..."
            value={solutionValue}
            onChange={(e) => onSolutionChange(day.id, e.target.value)}
            className="resize-y"
          />
        )}
      </div>
    </div>
  );
}

interface Day7SubmitCardProps {
  week: PlanWeek;
  day7: PlanDay | undefined;
  urlValue: string;
  urlError: string;
  solutionValue: string;
  isReadOnly: boolean;
  isHighlighted?: boolean;
  onUrlChange: (weekNumber: number, value: string) => void;
  onSolutionChange: (dayId: string, value: string) => void;
}

function Day7SubmitCard({
  week,
  day7,
  urlValue,
  urlError,
  solutionValue,
  isReadOnly,
  isHighlighted = false,
  onUrlChange,
  onSolutionChange,
}: Day7SubmitCardProps) {
  const projects = week.projects || [];
  const primaryProject = projects[0];

  return (
    <div
      id={`submit-week-${week.week_number}-day-7`}
      className={`p-5 space-y-4 transition-colors duration-300 ${
        isHighlighted
          ? "ring-2 ring-inset ring-[var(--accent-primary)] bg-[var(--accent-primary-soft)]/35"
          : "bg-[var(--accent-primary-soft)]/25"
      }`}
    >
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

      {/* 3. URL (Day 7 only) */}
      <div className="space-y-1.5">
        <label
          htmlFor={`url-week-${week.week_number}`}
          className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center gap-1.5"
        >
          <LinkIcon className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
          Project / Repository URL
        </label>
        {isReadOnly ? (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-[13px] font-mono break-all">
            {urlValue.trim() ? (
              <a
                href={urlValue}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent-primary)] hover:underline"
              >
                {urlValue}
              </a>
            ) : (
              <span className="text-[var(--text-muted)]">No URL submitted.</span>
            )}
          </div>
        ) : (
          <>
            <Input
              id={`url-week-${week.week_number}`}
              type="url"
              placeholder="https://github.com/username/project"
              value={urlValue}
              onChange={(e) => onUrlChange(week.week_number, e.target.value)}
              disabled={!primaryProject}
            />
            {urlError && (
              <p className="text-[12px] font-medium text-[var(--status-danger)]">
                {urlError}
              </p>
            )}
          </>
        )}
      </div>

      {/* 4. Solution */}
      <div className="space-y-1.5">
        <label
          htmlFor={`solution-week-${week.week_number}-day-7`}
          className="text-[12px] font-semibold text-[var(--text-primary)] block"
        >
          Solution
        </label>
        {isReadOnly ? (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] leading-[1.6] text-[var(--text-primary)] whitespace-pre-wrap">
            {solutionValue.trim() ? (
              solutionValue
            ) : (
              <span className="text-[var(--text-muted)]">No solution submitted for Day 7.</span>
            )}
          </div>
        ) : (
          <Textarea
            id={`solution-week-${week.week_number}-day-7`}
            placeholder="Describe your synthesis project implementation, architecture, and results..."
            value={solutionValue}
            onChange={(e) => day7 && onSolutionChange(day7.id, e.target.value)}
            disabled={!day7}
            className="resize-y"
          />
        )}
      </div>
    </div>
  );
}

function SubmitContent() {
  const searchParams = useSearchParams();
  const weekParam = Number(searchParams.get("week")) || 0;
  const dayParam = Number(searchParams.get("day")) || 0;

  const {
    weeks,
    submission,
    saveAllSolutions,
    isReadOnly,
  } = useSkillTrack();
  const { success, error } = useToast();

  // All weeks closed by default; open requested week when deep-linked
  const [openWeekNum, setOpenWeekNum] = useState<number | null>(
    weekParam >= 1 && weekParam <= 12 ? weekParam : null
  );
  const [highlightedTarget, setHighlightedTarget] = useState<{ week: number; day: number } | null>(
    weekParam >= 1 && weekParam <= 12 && dayParam >= 1 && dayParam <= 7
      ? { week: weekParam, day: dayParam }
      : null
  );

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

  // Draft state for all days and Day 7 URLs
  const [draftSolutions, setDraftSolutions] = useState<Record<string, string>>({});
  const [draftUrls, setDraftUrls] = useState<Record<number, string>>({});
  const [urlErrors, setUrlErrors] = useState<Record<number, string>>({});
  const [batchState, setBatchState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [batchErrorMsg, setBatchErrorMsg] = useState("");

  // Sync drafts from weeks when weeks load or change externally
  useEffect(() => {
    const nextSolutions: Record<string, string> = {};
    const nextUrls: Record<number, string> = {};
    for (const w of weeks) {
      for (const d of w.days || []) {
        nextSolutions[d.id] = d.notes || "";
      }
      nextUrls[w.week_number] = w.projects?.[0]?.github_url || "";
    }
    setDraftSolutions(nextSolutions);
    setDraftUrls(nextUrls);
  }, [weeks]);

  const hasUnsavedChanges = useMemo(() => {
    for (const w of weeks) {
      for (const d of w.days || []) {
        if ((draftSolutions[d.id] ?? (d.notes || "")) !== (d.notes || "")) {
          return true;
        }
      }
      const savedUrl = w.projects?.[0]?.github_url || "";
      if ((draftUrls[w.week_number] ?? savedUrl) !== savedUrl) {
        return true;
      }
    }
    return false;
  }, [weeks, draftSolutions, draftUrls]);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges || isReadOnly) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges, isReadOnly]);

  const allProjects: WeeklyProject[] = weeks.flatMap((w) => w.projects || []);
  const completedProjectsCount = allProjects.filter((p) => p.is_completed).length;

  const handleSolutionChange = (dayId: string, value: string) => {
    setDraftSolutions((prev) => ({ ...prev, [dayId]: value }));
    if (batchState === "saved" || batchState === "error") {
      setBatchState("idle");
      setBatchErrorMsg("");
    }
  };

  const handleUrlChange = (weekNumber: number, value: string) => {
    setDraftUrls((prev) => ({ ...prev, [weekNumber]: value }));
    if (urlErrors[weekNumber]) {
      setUrlErrors((prev) => {
        const next = { ...prev };
        delete next[weekNumber];
        return next;
      });
    }
    if (batchState === "saved" || batchState === "error") {
      setBatchState("idle");
      setBatchErrorMsg("");
    }
  };

  const handleSaveAllSolutions = async () => {
    if (isReadOnly) return;

    // Validate all Day 7 URLs
    const nextUrlErrors: Record<number, string> = {};
    for (const w of weeks) {
      const rawUrl = (draftUrls[w.week_number] ?? "").trim();
      if (rawUrl && !isValidHttpUrl(rawUrl)) {
        nextUrlErrors[w.week_number] =
          "Please enter a valid URL starting with http:// or https://";
      }
    }

    if (Object.keys(nextUrlErrors).length > 0) {
      setUrlErrors(nextUrlErrors);
      const firstInvalidWeek = Number(Object.keys(nextUrlErrors)[0]);
      setOpenWeekNum(firstInvalidWeek);
      setBatchState("error");
      setBatchErrorMsg(`Invalid URL in Week ${firstInvalidWeek}. Please fix it before saving.`);
      error("Invalid URL", `Check Week ${firstInvalidWeek} Day 7 URL.`);
      return;
    }

    const dayNotesUpdates: Array<{ dayId: string; notes: string }> = [];
    const projectUrlUpdates: Array<{ projectId: string; github_url: string }> = [];

    for (const w of weeks) {
      for (const d of w.days || []) {
        const currentVal = draftSolutions[d.id] ?? (d.notes || "");
        if (currentVal !== (d.notes || "")) {
          dayNotesUpdates.push({ dayId: d.id, notes: currentVal });
        }
      }
      const primaryProj = w.projects?.[0];
      if (primaryProj) {
        const trimmedUrl = (draftUrls[w.week_number] ?? (primaryProj.github_url || "")).trim();
        if (trimmedUrl !== (primaryProj.github_url || "")) {
          projectUrlUpdates.push({ projectId: primaryProj.id, github_url: trimmedUrl });
        }
      }
    }

    setBatchState("saving");
    setBatchErrorMsg("");
    const ok = await saveAllSolutions(dayNotesUpdates, projectUrlUpdates);
    if (ok) {
      setBatchState("saved");
      success("All solutions saved");
    } else {
      setBatchState("error");
      setBatchErrorMsg("Failed to save solutions. Please try again.");
      error("Failed to save solutions");
    }
  };

  const toggleWeekAccordion = (weekNumber: number) => {
    setOpenWeekNum((prev) => (prev === weekNumber ? null : weekNumber));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Submission & Deliverables" isReadOnly={isReadOnly} />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Heading + Single Save Solutions Button */}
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
              {!isReadOnly && hasUnsavedChanges && batchState !== "saving" && (
                <span className="text-[12px] font-medium text-[var(--status-warning)]">
                  Unsaved changes
                </span>
              )}
              {!isReadOnly && batchState === "saved" && !hasUnsavedChanges && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--status-success)]">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  Saved
                </span>
              )}
            </div>
            <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
              Portfolio &amp; Deliverables
            </h1>
            <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">
              Submit daily problem solutions and Day 7 synthesis project links across Weeks 1 to 12.
            </p>
            {batchState === "error" && batchErrorMsg && (
              <p className="text-[13px] font-medium text-[var(--status-danger)] flex items-center gap-1.5 pt-1">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
                {batchErrorMsg}
              </p>
            )}
          </div>

          {!isReadOnly && (
            <div className="shrink-0">
              <Button
                variant="default"
                onClick={handleSaveAllSolutions}
                isLoading={batchState === "saving"}
                className="min-h-[44px]"
              >
                <Save className="h-4 w-4 mr-2" strokeWidth={1.75} />
                {batchState === "saving" ? "Saving..." : "Save Solutions"}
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
                          <Day1To6SubmitCard
                            key={day.id}
                            weekNumber={week.week_number}
                            day={day}
                            solutionValue={draftSolutions[day.id] ?? (day.notes || "")}
                            isReadOnly={isReadOnly}
                            isHighlighted={
                              highlightedTarget?.week === week.week_number &&
                              highlightedTarget?.day === day.day_number
                            }
                            onSolutionChange={handleSolutionChange}
                          />
                        ))}

                        <Day7SubmitCard
                          week={week}
                          day7={day7}
                          urlValue={
                            draftUrls[week.week_number] ??
                            (week.projects?.[0]?.github_url || "")
                          }
                          urlError={urlErrors[week.week_number] || ""}
                          solutionValue={
                            day7 ? draftSolutions[day7.id] ?? (day7.notes || "") : ""
                          }
                          isReadOnly={isReadOnly}
                          isHighlighted={
                            highlightedTarget?.week === week.week_number &&
                            highlightedTarget?.day === 7
                          }
                          onUrlChange={handleUrlChange}
                          onSolutionChange={handleSolutionChange}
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
