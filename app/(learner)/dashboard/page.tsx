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
  Compass,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { profile, weeks, skills, submission, activities, lastUpdated } = useSkillTrack();

  const startDate = profile?.start_date || new Date().toISOString().split("T")[0];
  const { week: currentWeek, day: currentDay, dayTotal } = computeCurrentWeekAndDay(startDate);

  // Compute metrics
  const totalDays = 84;
  const completedDays = weeks.reduce(
    (acc, w) => acc + (w.days || []).filter((d) => d.is_completed).length,
    0
  );
  const percentComplete = Math.round((completedDays / totalDays) * 100);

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

  // Find current week and today's day data
  const currentWeekData = weeks.find((w) => w.week_number === currentWeek) || weeks[0];
  const todayDayData = currentWeekData?.days?.find((d) => d.day_number === currentDay);
  const todayDateStr = computeDayDate(startDate, currentWeek, currentDay);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="Learning Dashboard" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Welcome & Target Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-r from-card via-card to-indigo-50/30 dark:to-indigo-950/20 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Badge variant="indigo" className="font-mono">
                  Week {currentWeek} • Day {currentDay}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Target Date: {formatDate(todayDateStr)}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                {profile?.name ? `Keep pushing, ${profile.name}` : "AI Engineer Roadmap"}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Current Focus: <span className="text-foreground font-medium">{currentWeekData?.title}</span>.{" "}
                {todayDayData?.concepts || "Master key daily concepts and complete both interview-style problem sets."}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link href="/calendar">
                <Button className="shadow-sm">
                  Jump to Today <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/progress">
                <Button variant="outline">
                  View Analytics
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Core Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Progress"
            value={`${percentComplete}%`}
            subtitle={`${completedDays} of ${totalDays} days`}
            progressValue={percentComplete}
            icon={TrendingUp}
            colorClass="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/50"
          />

          <StatCard
            title="Days Completed"
            value={`${completedDays}`}
            subtitle={`Target: Day ${dayTotal} of 84`}
            icon={CalendarDays}
            badge={`${Math.round((completedDays / 84) * 100)}%`}
            colorClass="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-200/50"
          />

          <StatCard
            title="Current Cadence"
            value={`W${currentWeek} : D${currentDay}`}
            subtitle="Based on start date"
            icon={Clock}
            colorClass="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/50"
          />

          <StatCard
            title="Problems Solved"
            value={`${solvedProblems}`}
            subtitle={`${totalProblems - solvedProblems} remaining (144 total)`}
            icon={Code2}
            progressValue={(solvedProblems / totalProblems) * 100}
            colorClass="text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/50 border-violet-200/50"
          />

          <StatCard
            title="Projects Done"
            value={`${completedProjects}`}
            subtitle={`${totalProjects} weekly tasks total`}
            icon={FolderGit2}
            badge={`${completedProjects}/36`}
            colorClass="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-200/50"
          />

          <StatCard
            title="Skills Tracked"
            value={`${totalSkills}`}
            subtitle={`${proficientSkills} Proficient or above`}
            icon={Sparkles}
            colorClass="text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-200/50"
          />
        </div>

        {/* Two-Column Layout: Week Overview & Activity Stream */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 12-Week Roadmap Quick Grid (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-border/80">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base font-semibold">12-Week Curriculum Overview</CardTitle>
                  <CardDescription>
                    All 12 weeks from the official roadmap. Select any week to review days and projects.
                  </CardDescription>
                </div>
                <Link href="/calendar">
                  <Button variant="ghost" size="sm" className="text-xs">
                    Full Calendar <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {weeks.map((week) => {
                    const daysDone = (week.days || []).filter((d) => d.is_completed).length;
                    const weekPct = Math.round((daysDone / 7) * 100);
                    const isCurrent = week.week_number === currentWeek;

                    return (
                      <Link
                        key={week.id || week.week_number}
                        href={`/calendar?week=${week.week_number}`}
                        className={`group p-3.5 rounded-xl border transition-all text-left flex flex-col justify-between ${
                          isCurrent
                            ? "border-primary/50 bg-primary/[0.03] shadow-sm"
                            : "border-border/70 hover:border-border hover:bg-muted/40"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold font-mono text-indigo-600 dark:text-indigo-400">
                              Week {week.week_number.toString().padStart(2, "0")}
                            </span>
                            {isCurrent && (
                              <Badge variant="indigo" className="text-[10px] py-0 px-1.5">
                                Current
                              </Badge>
                            )}
                          </div>
                          <h4 className="text-xs font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {week.title}
                          </h4>
                          <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                            {week.weekly_outcome}
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[11px]">
                          <span className="text-muted-foreground">{daysDone} / 7 days</span>
                          <span className="font-mono font-medium text-foreground">{weekPct}%</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Submission Status Card */}
            <Card className="border-border/80">
              <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">Project Deliverables & Submission</span>
                    <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                      {submission?.status === "submitted" ? "Submitted to Mentor" : "Draft Status"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Record your GitHub repositories, live demo deployments, and reflection notes on your AI Engineer path.
                  </p>
                </div>
                <Link href="/submit">
                  <Button variant="secondary" size="sm" className="shrink-0">
                    <Send className="h-3.5 w-3.5 mr-1.5" />
                    Manage Submission
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Today's Action & Recent Activity */}
          <div className="space-y-6">
            {/* Today's Focus Card */}
            <Card className="border-border/80 bg-gradient-to-b from-card to-muted/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-amber-500" />
                    Today&apos;s Checklist
                  </CardTitle>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Day {currentDay} of 7
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-lg bg-card border border-border text-xs space-y-1">
                  <span className="text-muted-foreground block text-[10px] uppercase font-mono tracking-wider">
                    Core Concepts
                  </span>
                  <p className="font-medium text-foreground">
                    {todayDayData?.concepts || "Review foundational concepts."}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Daily Problems ({todayDayData?.problems?.length || 0})
                  </span>
                  {(todayDayData?.problems || []).map((prob) => (
                    <div
                      key={prob.id}
                      className="p-2.5 rounded-lg border border-border/80 bg-card text-xs flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            prob.is_solved ? "text-emerald-500" : "text-muted-foreground/40"
                          }`}
                        />
                        <span className={`truncate ${prob.is_solved ? "line-through text-muted-foreground" : "font-medium"}`}>
                          {prob.title}
                        </span>
                      </div>
                      <Badge variant={prob.is_solved ? "success" : "outline"} className="text-[10px] ml-2 shrink-0">
                        {prob.is_solved ? "Solved" : "Pending"}
                      </Badge>
                    </div>
                  ))}
                </div>

                <Link href={`/calendar?week=${currentWeek}&day=${currentDay}`} className="block w-full pt-1">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Open Day Details
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Recent Activity Feed */}
            <Card className="border-border/80">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-indigo-500" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No recent activities recorded yet. Complete today&apos;s problems to start your streak!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activities.slice(0, 6).map((act) => (
                      <div key={act.id} className="flex items-start space-x-2.5 text-xs">
                        <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-foreground font-medium line-clamp-1">{act.description}</p>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {formatTime(act.created_at)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Persistence & Sync status */}
            <div className="p-3 rounded-xl border border-border/60 bg-muted/30 text-xs flex items-center justify-between text-muted-foreground">
              <span>Database Sync</span>
              <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                Live RLS Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
