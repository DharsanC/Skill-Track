"use client";

import React from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeCurrentWeekAndDay, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Flame,
  Award,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Sparkles,
  BarChart3,
} from "lucide-react";

export default function ProgressPage() {
  const { profile, weeks, skills } = useSkillTrack();

  const startDate = profile?.start_date || new Date().toISOString().split("T")[0];
  const { week: curWeek, day: curDay } = computeCurrentWeekAndDay(startDate);

  // Overall metrics
  const totalDays = 84;
  const completedDays = weeks.reduce(
    (acc, w) => acc + (w.days || []).filter((d) => d.is_completed).length,
    0
  );
  const overallPercentage = Math.round((completedDays / totalDays) * 100);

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

  // Streak calculation (consecutive completed days)
  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  // Flatten all days in sequence
  const allDaysInOrder = weeks.flatMap((w) => w.days || []);
  for (const day of allDaysInOrder) {
    if (day.is_completed) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }
  currentStreak = tempStreak; // current running streak

  // Group skills by category
  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof skills>);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="Progress & Analytics" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Top Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border/80">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Overall Completion
                </span>
                <div className="text-3xl font-bold tracking-tight text-foreground mt-1">
                  {overallPercentage}%
                </div>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {completedDays} of 84 learning days
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50">
                <TrendingUp className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Learning Streak
                </span>
                <div className="text-3xl font-bold tracking-tight text-foreground mt-1 flex items-baseline gap-1">
                  {currentStreak} <span className="text-sm font-normal text-muted-foreground">days</span>
                </div>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  Best streak: {maxStreak} days
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/50">
                <Flame className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Problem Sets Solved
                </span>
                <div className="text-3xl font-bold tracking-tight text-foreground mt-1">
                  {solvedProblems} <span className="text-sm font-normal text-muted-foreground">/ 144</span>
                </div>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {Math.round((solvedProblems / totalProblems) * 100)}% accuracy rate
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 border border-violet-200/50">
                <Code2 className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                  Weekly Projects
                </span>
                <div className="text-3xl font-bold tracking-tight text-foreground mt-1">
                  {completedProjects} <span className="text-sm font-normal text-muted-foreground">/ 36</span>
                </div>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {totalProjects - completedProjects} deliverables left
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50">
                <Award className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Completion Trajectory Chart (SVG) */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  12-Week Completion Trajectory
                </CardTitle>
                <CardDescription>
                  Cumulative completed days vs target 84-day roadmap pace
                </CardDescription>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <span className="flex items-center text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-border mr-1.5" /> Target Pace
                </span>
                <span className="flex items-center text-primary font-medium">
                  <span className="h-2 w-2 rounded-full bg-primary mr-1.5" /> Your Progress
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <svg className="w-full h-full" viewBox="0 0 600 220" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="progressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid horizontal lines */}
                {[0, 50, 100, 150, 200].map((y, idx) => (
                  <line
                    key={idx}
                    x1="40"
                    y1={y + 10}
                    x2="580"
                    y2={y + 10}
                    stroke="currentColor"
                    className="text-border/60"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                ))}

                {/* Target trajectory line (diagonal dashed) */}
                <line
                  x1="40"
                  y1="210"
                  x2="580"
                  y2="10"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />

                {/* Compute points for actual progress */}
                {(() => {
                  let cumulative = 0;
                  const points: string[] = [];
                  const areaPoints: string[] = [`40,210`];

                  weeks.forEach((w, index) => {
                    const daysInW = (w.days || []).filter((d) => d.is_completed).length;
                    cumulative += daysInW;
                    const x = 40 + (index + 1) * (540 / 12);
                    const y = 210 - (cumulative / 84) * 200;
                    points.push(`${x},${y}`);
                    areaPoints.push(`${x},${y}`);
                  });

                  areaPoints.push(`${580},210`);

                  return (
                    <>
                      <polygon
                        points={areaPoints.join(" ")}
                        fill="url(#progressGrad)"
                      />
                      <polyline
                        points={`40,210 ${points.join(" ")}`}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {points.map((pt, i) => {
                        const [px, py] = pt.split(",");
                        return (
                          <circle
                            key={i}
                            cx={px}
                            cy={py}
                            r="3.5"
                            className="fill-indigo-600 dark:fill-indigo-400 stroke-card"
                            strokeWidth="2"
                          />
                        );
                      })}
                    </>
                  );
                })()}

                {/* X-axis week labels */}
                {weeks.map((w, i) => {
                  const x = 40 + (i + 0.5) * (540 / 12);
                  return (
                    <text
                      key={w.week_number}
                      x={x}
                      y="218"
                      textAnchor="middle"
                      className="text-[9px] fill-muted-foreground font-mono"
                    >
                      W{w.week_number}
                    </text>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        {/* Per-Week Progress Breakdown Bars */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Weekly Milestones Breakdown</CardTitle>
            <CardDescription>
              Detailed completion percentages for each of the 12 roadmap weeks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {weeks.map((w) => {
                const daysDone = (w.days || []).filter((d) => d.is_completed).length;
                const pct = Math.round((daysDone / 7) * 100);
                const isCurrent = w.week_number === curWeek;

                return (
                  <div key={w.week_number} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-semibold text-foreground">
                          Week {w.week_number.toString().padStart(2, "0")}
                        </span>
                        <span className="text-muted-foreground truncate max-w-[200px] sm:max-w-[240px]">
                          {w.title}
                        </span>
                        {isCurrent && (
                          <Badge variant="indigo" className="text-[9px] px-1.5 py-0">
                            Current
                          </Badge>
                        )}
                      </div>
                      <span className="font-mono font-medium text-foreground">{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Per-Skill Progress Breakdown */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              Categorized Competency Progress
            </CardTitle>
            <CardDescription>
              Track your mastery across all 26 core AI Engineer capabilities
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-1">
            {Object.entries(skillsByCategory).map(([category, catSkills]) => {
              const completedCount = catSkills.filter((s) => s.status === "Completed").length;
              const catPct = Math.round((completedCount / catSkills.length) * 100);

              return (
                <div key={category} className="space-y-2 border-b border-border/50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">{category}</span>
                    <span className="text-muted-foreground font-mono">
                      {completedCount} / {catSkills.length} Completed ({catPct}%)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                    {catSkills.map((sk) => (
                      <div
                        key={sk.id}
                        className="p-2.5 rounded-lg border border-border/70 bg-card text-xs flex items-center justify-between"
                      >
                        <div className="truncate mr-2">
                          <span className="font-medium text-foreground block truncate">{sk.name}</span>
                          <span className="text-[10px] text-muted-foreground">{sk.level}</span>
                        </div>
                        <Badge
                          variant={
                            sk.status === "Completed"
                              ? "success"
                              : sk.status === "In Progress"
                              ? "indigo"
                              : "outline"
                          }
                          className="text-[10px] shrink-0"
                        >
                          {sk.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
