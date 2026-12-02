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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
      <Header title="Learning Dashboard" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto space-y-8 sm:space-y-12">
        {/* Welcome & Target Banner */}
        <section className="rounded-lg border-2 border-[var(--black)] bg-[var(--white)] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-[65ch]">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="indigo" className="font-mono">
                  {hasPlan ? `Week ${currentWeek} • Day ${currentDay}` : "No Plan Loaded"}
                </Badge>
                {todayDateStr && (
                  <span className="text-[13px] leading-[1.4] text-[var(--black)]">
                    Target Date: {formatDate(todayDateStr)}
                  </span>
                )}
              </div>
              <h2 className="text-[28px] font-bold leading-[1.3] tracking-tight text-[var(--black)]">
                {profile?.name ? `Keep pushing, ${profile.name}` : "AI Engineer Roadmap"}
              </h2>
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

            <div className="flex flex-wrap items-center gap-4 shrink-0">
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

        {/* Core Metric Cards */}
        <section aria-label="Key Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
        </section>

        {/* Two-Column Layout: Week Overview & Today / Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 12-Week Roadmap Quick Grid */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>12-Week Curriculum Overview</CardTitle>
                  <CardDescription>
                    Select any week to review daily concepts, problem sets, and projects.
                  </CardDescription>
                </div>
                <Link href="/calendar" className="shrink-0">
                  <Button variant="outline" size="sm">
                    Full Calendar <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {weeks.length === 0 ? (
                  <div className="p-8 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                    <h4 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                      No curriculum weeks found
                    </h4>
                    <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[50ch] mx-auto">
                      Once your account is signed in and seeded, all 12 roadmap weeks will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {weeks.map((week) => {
                      const daysDone = (week.days || []).filter((d) => d.is_completed).length;
                      const weekPct = Math.round((daysDone / 7) * 100);
                      const isCurrent = week.week_number === currentWeek;

                      return (
                        <Link
                          key={week.id || week.week_number}
                          href={`/calendar?week=${week.week_number}`}
                          className={`group p-4 rounded-lg transition-colors duration-150 text-left flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)] ${
                            isCurrent
                              ? "border-2 border-[var(--black)] bg-[var(--white)]"
                              : "border border-[var(--black)] bg-[var(--white)] hover:bg-[var(--black)] hover:text-[var(--white)]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[12px] font-bold font-mono">
                                Week {week.week_number.toString().padStart(2, "0")}
                              </span>
                              {isCurrent && (
                                <Badge variant="indigo" className="text-[12px]">
                                  Current
                                </Badge>
                              )}
                            </div>
                            <h4 className="text-[16px] font-semibold leading-[1.3] line-clamp-1">
                              {week.title}
                            </h4>
                            <p className="text-[13px] leading-[1.4] line-clamp-1 mt-1">
                              {week.weekly_outcome}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-current flex items-center justify-between text-[12px] font-mono">
                            <span>{daysDone} / 7 days</span>
                            <span className="font-bold">{weekPct}%</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Submission Status Card */}
            <Card>
              <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2 max-w-[65ch]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                      Project Deliverables &amp; Submission
                    </span>
                    <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                      {submission?.status === "submitted"
                        ? "Submitted to Mentor"
                        : submission
                        ? "Draft Status"
                        : "Not Started"}
                    </Badge>
                  </div>
                  <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                    Record your GitHub repositories, live demo deployments, and reflection notes.
                  </p>
                </div>
                <Link href="/submit" className="shrink-0">
                  <Button variant="outline" size="sm">
                    <Send className="h-4 w-4 mr-2" strokeWidth={1.75} />
                    Manage Submission
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Today's Action & Recent Activity */}
          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-4 w-4" strokeWidth={1.75} />
                    Today&apos;s Checklist
                  </CardTitle>
                  <span className="text-[12px] font-mono font-semibold text-[var(--black)]">
                    {hasPlan ? `Day ${currentDay} of 7` : "—"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!todayDayData ? (
                  <div className="p-4 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                    <p className="text-[14px] font-semibold text-[var(--black)]">No tasks for today</p>
                    <p className="text-[13px] leading-[1.4] text-[var(--black)]">
                      Open the Calendar to select a week and day.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 rounded-lg border border-[var(--black)] space-y-2">
                      <span className="block text-[12px] uppercase font-bold tracking-wider">
                        Core Concepts
                      </span>
                      <p className="text-[14px] leading-[1.6] font-medium text-[var(--black)]">
                        {todayDayData.concepts}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[13px] font-semibold text-[var(--black)]">
                        Daily Problems ({todayDayData.problems?.length || 0})
                      </span>
                      {(todayDayData.problems || []).map((prob) => (
                        <div
                          key={prob.id}
                          className="p-3 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[14px] flex items-center justify-between gap-2 min-h-[48px]"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={prob.is_solved ? 2 : 1.5} />
                            <span className={`truncate ${prob.is_solved ? "line-through" : "font-medium"}`}>
                              {prob.title}
                            </span>
                          </div>
                          <Badge variant={prob.is_solved ? "success" : "outline"} className="shrink-0">
                            {prob.is_solved ? "Solved" : "Pending"}
                          </Badge>
                        </div>
                      ))}
                    </div>

                    <Link href={`/calendar?week=${currentWeek}&day=${currentDay}`} className="block w-full pt-2">
                      <Button variant="outline" className="w-full">
                        Open Day Details
                      </Button>
                    </Link>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Recent Activity Feed */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4" strokeWidth={1.75} />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <div className="p-4 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                    <p className="text-[14px] font-semibold text-[var(--black)]">No recent activity</p>
                    <p className="text-[13px] leading-[1.4] text-[var(--black)]">
                      Complete a problem or day to record your progress.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--black)]">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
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
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
