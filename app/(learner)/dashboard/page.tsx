"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Code2,
  FolderGit2,
  ArrowRight,
  Clock,
  Send,
  Zap,
  TrendingUp,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

function formatPossessive(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Learner’s";
  return trimmed.toLowerCase().endsWith("s") ? `${trimmed}’` : `${trimmed}’s`;
}

function formatLastUpdatedLocal(timestamp: string | null | undefined): string {
  if (!timestamp) return "—";
  try {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return timestamp;
  }
}

export default function DashboardPage() {
  const {
    profile,
    weeks,
    submission,
    loading,
    lastUpdated,
    activeWeek,
    activeDay,
    setChecklistDay,
    isReadOnly,
    isProfessor,
  } = useSkillTrack();
  const { success, error } = useToast();

  const [isSettingChecklist, setIsSettingChecklist] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<number>(activeWeek);
  const [selectedDay, setSelectedDay] = useState<number>(activeDay);
  const [checklistError, setChecklistError] = useState("");
  const [savingChecklist, setSavingChecklist] = useState(false);

  const hasPlan = weeks.length > 0;
  const totalDays = 84;
  const completedDays = weeks.reduce(
    (acc, w) => acc + (w.days || []).filter((d) => d.is_completed).length,
    0
  );
  const percentComplete = hasPlan ? Math.round((completedDays / totalDays) * 100) : 0;

  const totalProblems = 144;
  const solvedProblems = weeks.reduce(
    (acc, w) =>
      acc +
      (w.days || []).reduce(
        (dAcc, d) => dAcc + (d.problems || []).filter((p) => p.is_solved).length,
        0
      ),
    0
  );

  const totalProjects = 36;
  const completedProjects = weeks.reduce(
    (acc, w) => acc + (w.projects || []).filter((p) => p.is_completed).length,
    0
  );

  const activeWeekData = weeks.find((w) => w.week_number === activeWeek) || weeks[0];
  const todayDayData = activeWeekData?.days?.find((d) => d.day_number === activeDay);

  const learnerName =
    profile?.name?.trim() || profile?.email?.split("@")[0] || "Learner";

  const greetingText = isProfessor
    ? `${formatPossessive(learnerName)} Learning Plan`
    : `Welcome Back, ${learnerName}`;

  // Find most recent previously completed day
  const completedDaysList = weeks.flatMap((w) =>
    (w.days || [])
      .filter((d) => d.is_completed)
      .map((d) => ({ ...d, week_number: w.week_number }))
  );
  completedDaysList.sort((a, b) => {
    const timeA = a.completed_at ? new Date(a.completed_at).getTime() : 0;
    const timeB = b.completed_at ? new Date(b.completed_at).getTime() : 0;
    if (timeA !== timeB) return timeB - timeA;
    return b.week_number * 10 + b.day_number - (a.week_number * 10 + a.day_number);
  });
  const lastCompletedDay = completedDaysList[0] || null;
  const lastCompletedSolvedCount = lastCompletedDay
    ? (lastCompletedDay.problems || []).filter((p) => p.is_solved).length
    : 0;

  const openChecklistSelector = () => {
    const nextDay = activeDay < 7 ? activeDay + 1 : 1;
    const nextWeek = activeDay < 7 ? activeWeek : Math.min(12, activeWeek + 1);
    setSelectedWeek(nextWeek);
    setSelectedDay(nextDay);
    setChecklistError("");
    setIsSettingChecklist(true);
  };

  const handleConfirmChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecklistError("");
    setSavingChecklist(true);
    const res = await setChecklistDay(selectedWeek, selectedDay);
    setSavingChecklist(false);
    if (res.ok) {
      setIsSettingChecklist(false);
      success("Today's Checklist updated", `Week ${selectedWeek} · Day ${selectedDay}`);
    } else {
      const msg = res.error || "Unable to set Today's Checklist.";
      setChecklistError(msg);
      error("Cannot set checklist", msg);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Dashboard" isReadOnly={isReadOnly} />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Top Workspace Header */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="space-y-2 max-w-[68ch]">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="indigo" className="font-mono tabular-nums">
                  {hasPlan ? `Week ${activeWeek} · Day ${activeDay}` : "No Plan Loaded"}
                </Badge>
              </div>
              <h1 className="text-[26px] sm:text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
                {greetingText}
              </h1>
              <p className="text-[14px] sm:text-[15px] leading-[1.55] text-[var(--text-secondary)]">
                {hasPlan ? (
                  <>
                    Current Focus:{" "}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {activeWeekData?.title}
                    </strong>
                    .{" "}
                    {todayDayData?.concepts ||
                      "Complete daily concepts and interview-style problem sets."}
                  </>
                ) : loading ? (
                  "Loading your roadmap data..."
                ) : (
                  "Sign in with an initialized account to load your 12-week roadmap and daily problem sets."
                )}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
              {hasPlan && (
                <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                  Last updated: {formatLastUpdatedLocal(lastUpdated)}
                </span>
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <Link href="/calendar">
                  <Button>
                    Jump to Today <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
                  </Button>
                </Link>
                <Link href="/progress">
                  <Button variant="outline">View Analytics</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Core Metrics Strip */}
        <section aria-label="Key Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Overall Progress"
            value={`${percentComplete}%`}
            subtitle={`${completedDays} of ${totalDays} days completed`}
            progressValue={percentComplete}
            icon={TrendingUp}
          />
          <StatCard
            title="Problems Solved"
            value={`${solvedProblems}/${totalProblems}`}
            subtitle={`${Math.max(0, totalProblems - solvedProblems)} remaining`}
            progressValue={(solvedProblems / totalProblems) * 100}
            icon={Code2}
          />
          <StatCard
            title="Weekly Projects"
            value={`${completedProjects}/${totalProjects}`}
            subtitle="3 mini-projects per week"
            progressValue={(completedProjects / totalProjects) * 100}
            icon={FolderGit2}
          />
          <StatCard
            title="Days Completed"
            value={`${completedDays} / ${totalDays} days`}
            subtitle={`${Math.max(0, totalDays - completedDays)} remaining`}
            progressValue={percentComplete}
            icon={CalendarDays}
          />
        </section>

        {/* Asymmetric 12-Column Curriculum & Today's Focus */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Cols: Curriculum Table */}
          <div className="lg:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold leading-[1.3] text-[var(--text-primary)]">
                  12-Week Curriculum
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
                  Select any week to inspect daily concepts, problem sets, and weekly projects.
                </p>
              </div>
              <Link href="/calendar" className="shrink-0">
                <Button variant="ghost" size="sm">
                  Full Calendar <ArrowRight className="ml-1.5 h-3.5 w-3.5" strokeWidth={2} />
                </Button>
              </Link>
            </div>

            {weeks.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                  No curriculum weeks found
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-[48ch] mx-auto">
                  Once your account is signed in and seeded, all 12 roadmap weeks will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {weeks.map((week) => {
                  const daysDone = (week.days || []).filter((d) => d.is_completed).length;
                  const weekPct = Math.round((daysDone / 7) * 100);
                  const isCurrent = week.week_number === activeWeek;

                  return (
                    <Link
                      key={week.id || week.week_number}
                      href={`/calendar?week=${week.week_number}`}
                      className="group px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-150 hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)]"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <span
                          className={`font-mono tabular-nums text-[12px] font-bold shrink-0 px-2 py-1 rounded ${
                            isCurrent
                              ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]"
                              : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                          }`}
                        >
                          W{week.week_number.toString().padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent-primary)] transition-colors">
                              {week.title}
                            </span>
                            {isCurrent && (
                              <Badge variant="indigo" className="shrink-0">
                                Current
                              </Badge>
                            )}
                          </div>
                          <span className="text-[12px] text-[var(--text-secondary)] block truncate mt-0.5">
                            {week.weekly_outcome}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 pl-12 sm:pl-0">
                        <div className="w-20 hidden sm:block">
                          <Progress value={weekPct} className="h-1.5" />
                        </div>
                        <span className="font-mono tabular-nums text-[12px] text-[var(--text-secondary)] w-12 text-right">
                          {daysDone}/7d
                        </span>
                        <span className="font-mono tabular-nums text-[12px] font-semibold text-[var(--text-primary)] w-10 text-right">
                          {weekPct}%
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all shrink-0"
                          strokeWidth={1.75}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 4 Cols: Today's Checklist + Submission + Recent Activity */}
          <div className="lg:col-span-4 space-y-6">
            {/* Today's Checklist */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--accent-primary-soft)]/50 flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Zap className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
                  Today&apos;s Checklist
                </h3>
                <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--accent-primary)]">
                  {hasPlan ? `W${activeWeek} · Day ${activeDay}/7` : "—"}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {!todayDayData ? (
                  <div className="py-2 space-y-1.5">
                    <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                      No tasks for today
                    </p>
                    <p className="text-[13px] text-[var(--text-secondary)]">
                      Open the Calendar to select a week and day.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="block text-[11px] uppercase font-semibold tracking-wider text-[var(--text-muted)]">
                        Core Concepts
                      </span>
                      <p className="text-[13px] leading-[1.55] text-[var(--text-primary)]">
                        {todayDayData.concepts}
                      </p>
                    </div>

                    <div className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                      {activeDay === 7
                        ? (activeWeekData?.projects || []).map((proj) => (
                            <div
                              key={proj.id}
                              className="py-2.5 flex items-center justify-between gap-2 text-[13px]"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {proj.is_completed ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[var(--status-success)]"
                                    strokeWidth={2}
                                  />
                                ) : (
                                  <Circle
                                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                    strokeWidth={1.75}
                                  />
                                )}
                                <span
                                  className={`truncate ${
                                    proj.is_completed
                                      ? "line-through text-[var(--text-muted)]"
                                      : "font-medium text-[var(--text-primary)]"
                                  }`}
                                >
                                  {proj.title}
                                </span>
                              </div>
                              <Badge
                                variant={proj.is_completed ? "success" : "secondary"}
                                className="shrink-0"
                              >
                                {proj.is_completed ? "Done" : "Pending"}
                              </Badge>
                            </div>
                          ))
                        : (todayDayData.problems || []).map((prob) => (
                            <div
                              key={prob.id}
                              className="py-2.5 flex items-center justify-between gap-2 text-[13px]"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {prob.is_solved ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-[var(--status-success)]"
                                    strokeWidth={2}
                                  />
                                ) : (
                                  <Circle
                                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                    strokeWidth={1.75}
                                  />
                                )}
                                <span
                                  className={`truncate ${
                                    prob.is_solved
                                      ? "line-through text-[var(--text-muted)]"
                                      : "font-medium text-[var(--text-primary)]"
                                  }`}
                                >
                                  {prob.title}
                                </span>
                              </div>
                              <Badge
                                variant={prob.is_solved ? "success" : "secondary"}
                                className="shrink-0"
                              >
                                {prob.is_solved ? "Solved" : "Pending"}
                              </Badge>
                            </div>
                          ))}
                    </div>

                    {!isReadOnly && (
                      <div className="space-y-2.5 pt-1">
                        <Link
                          href={`/calendar?week=${activeWeek}&day=${activeDay}`}
                          className="block w-full"
                        >
                          <Button className="w-full">Open Day Details</Button>
                        </Link>

                        {!isSettingChecklist ? (
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={openChecklistSelector}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 mr-2" strokeWidth={1.75} />
                            Set Today&apos;s Checklist
                          </Button>
                        ) : (
                          <form
                            onSubmit={handleConfirmChecklist}
                            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-3"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label
                                  htmlFor="checklist-week"
                                  className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1"
                                >
                                  Week
                                </label>
                                <select
                                  id="checklist-week"
                                  value={selectedWeek}
                                  onChange={(e) => {
                                    setSelectedWeek(Number(e.target.value));
                                    if (checklistError) setChecklistError("");
                                  }}
                                  className="flex h-9 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] text-[var(--text-primary)]"
                                >
                                  {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
                                    <option key={w} value={w}>
                                      Week {w}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label
                                  htmlFor="checklist-day"
                                  className="block text-[11px] font-semibold text-[var(--text-secondary)] mb-1"
                                >
                                  Day
                                </label>
                                <select
                                  id="checklist-day"
                                  value={selectedDay}
                                  onChange={(e) => {
                                    setSelectedDay(Number(e.target.value));
                                    if (checklistError) setChecklistError("");
                                  }}
                                  className="flex h-9 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] text-[var(--text-primary)]"
                                >
                                  {Array.from({ length: 7 }, (_, i) => i + 1).map((d) => (
                                    <option key={d} value={d}>
                                      Day {d}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {checklistError && (
                              <p className="text-[12px] font-medium text-[var(--status-danger)]">
                                {checklistError}
                              </p>
                            )}

                            <div className="flex items-center justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setIsSettingChecklist(false);
                                  setChecklistError("");
                                }}
                              >
                                Cancel
                              </Button>
                              <Button type="submit" size="sm" isLoading={savingChecklist}>
                                Confirm
                              </Button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Submission Summary */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                  Submission
                </h3>
                <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                  {submission?.status === "submitted"
                    ? "Submitted"
                    : submission
                    ? "Draft"
                    : "Not Started"}
                </Badge>
              </div>
              <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                Record daily solutions and Day 7 synthesis links for professor review.
              </p>
              <Link href="/submit" className="inline-block pt-1">
                <Button variant="outline" size="sm">
                  <Send className="h-3.5 w-3.5 mr-2" strokeWidth={1.75} />
                  Manage Submission
                </Button>
              </Link>
            </div>

            {/* Recent Activity: Previous Completed Day Only */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm space-y-3">
              <h3 className="text-[15px] font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
                Recent Activity
              </h3>

              {!lastCompletedDay ? (
                <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                  No completed day yet
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[var(--text-primary)]">
                        Week {lastCompletedDay.week_number} · Day {lastCompletedDay.day_number} completed
                      </span>
                      <Badge variant="success">
                        {lastCompletedSolvedCount} Problem{lastCompletedSolvedCount === 1 ? "" : "s"} solved
                      </Badge>
                    </div>
                    <p className="text-[13px] leading-[1.5] text-[var(--text-secondary)]">
                      {lastCompletedDay.concepts}
                    </p>
                  </div>

                  <Link
                    href={`/submit?week=${lastCompletedDay.week_number}&day=${lastCompletedDay.day_number}`}
                    className="inline-block"
                  >
                    <Button variant="outline" size="sm">
                      View <ArrowRight className="ml-1.5 h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
