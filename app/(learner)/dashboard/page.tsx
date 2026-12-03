"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeCurrentWeekAndDay, computeDayDate, formatDate, formatTime } from "@/lib/utils";
import {
  CalendarDays,
  CheckCircle2,
  Code2,
  FolderGit2,
  Sparkles,
  ArrowRight,
  Clock,
  Send,
  Zap,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { profile, weeks, skills, submission, activities, loading } = useSkillTrack();

  const hasPlan = weeks.length > 0;
  const startDate = profile?.start_date || "";
  const { week: currentWeek, day: currentDay, dayTotal } = startDate
    ? computeCurrentWeekAndDay(startDate)
    : { week: 1, day: 1, dayTotal: 1 };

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

  const totalSkills = skills.length;
  const proficientSkills = skills.filter(
    (s) => s.level === "Proficient" || s.level === "Advanced" || s.level === "Mastered"
  ).length;

  const currentWeekData = weeks.find((w) => w.week_number === currentWeek) || weeks[0];
  const todayDayData = currentWeekData?.days?.find((d) => d.day_number === currentDay);
  const todayDateStr = startDate ? computeDayDate(startDate, currentWeek, currentDay) : "";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="Dashboard" />

      <div className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1200px] w-full mx-auto space-y-12 lg:space-y-16">
        {/* Editorial Page Header */}
        <section className="border-b-2 border-[var(--black)] pb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-[65ch]">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="indigo" className="font-mono">
                  {hasPlan ? `Week ${currentWeek} • Day ${currentDay}` : "No Plan Loaded"}
                </Badge>
                {todayDateStr && (
                  <span className="text-[13px] leading-[1.4] font-mono text-[var(--black)]">
                    Target Date: {formatDate(todayDateStr)}
                  </span>
                )}
              </div>
              <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.2] tracking-tight text-[var(--black)]">
                {profile?.name ? `Keep pushing, ${profile.name}` : "AI Engineer Roadmap"}
              </h1>
              <p className="text-[16px] leading-[1.6] text-[var(--black)]">
                {hasPlan ? (
                  <>
                    Current Focus: <strong className="font-semibold">{currentWeekData?.title}</strong>.{" "}
                    {todayDayData?.concepts || "Complete daily concepts and interview-style problem sets."}
                  </>
                ) : loading ? (
                  "Loading your roadmap data..."
                ) : (
                  "Sign in with an initialized account to load your 12-week roadmap and daily problem sets."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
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
        </section>

        {/* 01: Core Metrics (Unboxed Typographic Figures) */}
        <section aria-label="Key Metrics" className="space-y-6">
          <div className="flex items-baseline gap-3">
            <span className="text-[13px] font-mono font-bold text-[var(--black)]">01</span>
            <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
              Progress Overview
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <StatCard
              title="Total Progress"
              value={`${percentComplete}%`}
              subtitle={`${completedDays} of ${totalDays} days`}
              progressValue={percentComplete}
              icon={TrendingUp}
            />

            <StatCard
              title="Days Completed"
              value={`${completedDays}`}
              subtitle={hasPlan ? `Target: Day ${dayTotal} of 84` : "0 of 84 days"}
              icon={CalendarDays}
              badge={`${percentComplete}%`}
            />

            <StatCard
              title="Current Cadence"
              value={hasPlan ? `W${currentWeek} : D${currentDay}` : "—"}
              subtitle={startDate ? "Based on start date" : "Start date not set"}
              icon={Clock}
            />

            <StatCard
              title="Problems Solved"
              value={`${solvedProblems}`}
              subtitle={`${Math.max(0, totalProblems - solvedProblems)} remaining (${totalProblems} total)`}
              icon={Code2}
              progressValue={(solvedProblems / totalProblems) * 100}
            />

            <StatCard
              title="Projects Done"
              value={`${completedProjects}`}
              subtitle={`${totalProjects} weekly tasks total`}
              icon={FolderGit2}
              badge={`${completedProjects}/36`}
            />

            <StatCard
              title="Skills Tracked"
              value={`${totalSkills}`}
              subtitle={`${proficientSkills} Proficient or above`}
              icon={Sparkles}
            />
          </div>
        </section>

        {/* 02: Asymmetric 12-Column Curriculum & Today's Focus */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t-2 border-[var(--black)] pt-8">
          {/* Left 8 Cols: Ruled Curriculum Table */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-[13px] font-mono font-bold text-[var(--black)]">02</span>
                  <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
                    12-Week Curriculum
                  </h2>
                </div>
                <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
                  Select any week to inspect daily concepts, problem sets, and weekly projects.
                </p>
              </div>
              <Link href="/calendar" className="shrink-0">
                <Button variant="ghost" size="sm">
                  Full Calendar <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.75} />
                </Button>
              </Link>
            </div>

            {weeks.length === 0 ? (
              <div className="py-12 border-t border-b border-[var(--black)] text-center space-y-2">
                <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                  No curriculum weeks found
                </h3>
                <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[50ch] mx-auto">
                  Once your account is signed in and seeded, all 12 roadmap weeks will appear here.
                </p>
              </div>
            ) : (
              <div className="border-t border-b border-[var(--black)] divide-y divide-[var(--black)]">
                {weeks.map((week) => {
                  const daysDone = (week.days || []).filter((d) => d.is_completed).length;
                  const weekPct = Math.round((daysDone / 7) * 100);
                  const isCurrent = week.week_number === currentWeek;

                  return (
                    <Link
                      key={week.id || week.week_number}
                      href={`/calendar?week=${week.week_number}`}
                      className="group py-4 min-h-[56px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-150 hover:bg-[var(--black)] hover:text-[var(--white)] px-2 -mx-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)]"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        <span className="font-mono text-[13px] font-bold shrink-0 w-16">
                          W{week.week_number.toString().padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[16px] font-semibold leading-[1.3] truncate">
                              {week.title}
                            </span>
                            {isCurrent && (
                              <Badge variant="indigo" className="shrink-0">
                                Current
                              </Badge>
                            )}
                          </div>
                          <span className="text-[13px] leading-[1.4] block truncate mt-0.5">
                            {week.weekly_outcome}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 pl-20 sm:pl-0 font-mono text-[13px]">
                        <span>{daysDone}/7 days</span>
                        <span className="font-bold w-10 text-right">{weekPct}%</span>
                        <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 4 Cols: Today's Checklist (One Emphasis Element) + Activity + Submission */}
          <div className="lg:col-span-4 space-y-12">
            {/* Deliberate Emphasis Element on Dashboard */}
            <div className="rounded-lg border-2 border-[var(--black)] bg-[var(--white)] p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)] flex items-center gap-2">
                  <Zap className="h-4 w-4" strokeWidth={1.75} />
                  Today&apos;s Checklist
                </h3>
                <span className="text-[12px] font-mono font-bold text-[var(--black)]">
                  {hasPlan ? `Day ${currentDay}/7` : "—"}
                </span>
              </div>

              {!todayDayData ? (
                <div className="py-4 border-t border-[var(--black)] space-y-2">
                  <p className="text-[14px] font-semibold text-[var(--black)]">No tasks for today</p>
                  <p className="text-[13px] leading-[1.4] text-[var(--black)]">
                    Open the Calendar to select a week and day.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="border-t border-[var(--black)] pt-4 space-y-1">
                    <span className="block text-[12px] uppercase font-bold tracking-wider">
                      Core Concepts
                    </span>
                    <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                      {todayDayData.concepts}
                    </p>
                  </div>

                  <div className="border-t border-[var(--black)] divide-y divide-[var(--black)]">
                    {(todayDayData.problems || []).map((prob) => (
                      <div
                        key={prob.id}
                        className="py-3 min-h-[48px] flex items-center justify-between gap-2 text-[14px]"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={prob.is_solved ? 2 : 1.5} />
                          <span className={`truncate ${prob.is_solved ? "line-through" : "font-medium"}`}>
                            {prob.title}
                          </span>
                        </div>
                        <span className="text-[12px] font-mono font-semibold shrink-0">
                          {prob.is_solved ? "Solved" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Link href={`/calendar?week=${currentWeek}&day=${currentDay}`} className="block w-full pt-2">
                    <Button className="w-full">Open Day Details</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Submission Summary */}
            <div className="border-t-2 border-[var(--black)] pt-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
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
              <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                Record GitHub repositories, live demos, and reflection notes for mentor review.
              </p>
              <Link href="/submit" className="inline-block">
                <Button variant="outline" size="sm">
                  <Send className="h-4 w-4 mr-2" strokeWidth={1.75} />
                  Manage Submission
                </Button>
              </Link>
            </div>

            {/* Recent Activity Feed (Ruled Rows) */}
            <div className="border-t-2 border-[var(--black)] pt-6 space-y-4">
              <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)] flex items-center gap-2">
                <Clock className="h-4 w-4" strokeWidth={1.75} />
                Recent Activity
              </h3>

              {activities.length === 0 ? (
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                  No recent activity recorded yet. Complete a problem or day to start.
                </p>
              ) : (
                <div className="border-t border-[var(--black)] divide-y divide-[var(--black)]">
                  {activities.slice(0, 6).map((act) => (
                    <div key={act.id} className="py-3 min-h-[48px] flex items-start gap-3">
                      <div className="h-2 w-2 rounded-full bg-[var(--black)] mt-2 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] leading-[1.4] font-medium text-[var(--black)] line-clamp-2">
                          {act.description}
                        </p>
                        <span className="text-[12px] font-mono text-[var(--black)]">
                          {formatTime(act.created_at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
