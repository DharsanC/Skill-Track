"use client";

import React from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeCurrentWeekAndDay } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Flame,
  Award,
  Code2,
  Sparkles,
  BarChart3,
} from "lucide-react";

export default function ProgressPage() {
  const { profile, weeks, skills } = useSkillTrack();

  const hasPlan = weeks.length > 0;
  const startDate = profile?.start_date || "";
  const { week: curWeek } = startDate
    ? computeCurrentWeekAndDay(startDate)
    : { week: 1 };

  const totalDays = 84;
  const completedDays = weeks.reduce(
    (acc, w) => acc + (w.days || []).filter((d) => d.is_completed).length,
    0
  );
  const overallPercentage = hasPlan ? Math.round((completedDays / totalDays) * 100) : 0;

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

  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  const allDaysInOrder = weeks.flatMap((w) => w.days || []);
  for (const day of allDaysInOrder) {
    if (day.is_completed) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }
  currentStreak = tempStreak;

  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof skills>);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="Progress & Analytics" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto space-y-8 sm:space-y-12">
        {/* Top Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Overall Completion
                </span>
                <div className="text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--black)] mt-2">
                  {overallPercentage}%
                </div>
                <span className="text-[13px] text-[var(--black)] mt-1 block">
                  {completedDays} of 84 learning days
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)]">
                <TrendingUp className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Learning Streak
                </span>
                <div className="text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--black)] mt-2 flex items-baseline gap-1">
                  {currentStreak} <span className="text-[14px] font-normal">days</span>
                </div>
                <span className="text-[13px] text-[var(--black)] mt-1 block">
                  Best streak: {maxStreak} days
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)]">
                <Flame className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Problem Sets Solved
                </span>
                <div className="text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--black)] mt-2">
                  {solvedProblems} <span className="text-[14px] font-normal">/ 144</span>
                </div>
                <span className="text-[13px] text-[var(--black)] mt-1 block">
                  {Math.round((solvedProblems / totalProblems) * 100)}% solved
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)]">
                <Code2 className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Weekly Projects
                </span>
                <div className="text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--black)] mt-2">
                  {completedProjects} <span className="text-[14px] font-normal">/ 36</span>
                </div>
                <span className="text-[13px] text-[var(--black)] mt-1 block">
                  {totalProjects - completedProjects} deliverables left
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)]">
                <Award className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Completion Trajectory Chart (Strict Black & White Patterned SVG) */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" strokeWidth={1.75} />
                  12-Week Completion Trajectory
                </CardTitle>
                <CardDescription>
                  Cumulative completed days vs target 84-day roadmap pace
                </CardDescription>
              </div>
              <div className="flex items-center gap-4 text-[13px] font-medium text-[var(--black)]">
                <span className="flex items-center gap-2">
                  <span className="w-4 border-t-2 border-dashed border-[var(--black)] inline-block" /> Target Pace
                </span>
                <span className="flex items-center gap-2 font-bold">
                  <span className="w-4 border-t-2 border-[var(--black)] inline-block" /> Your Progress
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {weeks.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                <p className="text-[16px] font-bold text-[var(--black)]">No trajectory data yet</p>
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                  Sign in with a seeded account to track your 12-week completion curve.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full overflow-x-auto">
                <svg className="w-full h-full min-w-[420px]" viewBox="0 0 600 220" preserveAspectRatio="none">
                  <defs>
                    <pattern id="bwHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                      <line x1="0" y1="0" x2="0" y2="6" stroke="#000000" strokeWidth="1.5" />
                    </pattern>
                  </defs>

                  {[0, 50, 100, 150, 200].map((y, idx) => (
                    <line
                      key={idx}
                      x1="40"
                      y1={y + 10}
                      x2="580"
                      y2={y + 10}
                      stroke="#000000"
                      strokeDasharray="2 6"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Target trajectory line */}
                  <line
                    x1="40"
                    y1="210"
                    x2="580"
                    y2="10"
                    stroke="#000000"
                    strokeDasharray="6 4"
                    strokeWidth="1.5"
                  />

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

                    areaPoints.push(`580,210`);

                    return (
                      <>
                        <polygon points={areaPoints.join(" ")} fill="url(#bwHatch)" />
                        <polyline
                          points={`40,210 ${points.join(" ")}`}
                          fill="none"
                          stroke="#000000"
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
                              r="4"
                              fill="#000000"
                              stroke="#FFFFFF"
                              strokeWidth="2"
                            />
                          );
                        })}
                      </>
                    );
                  })()}

                  {weeks.map((w, i) => {
                    const x = 40 + (i + 0.5) * (540 / 12);
                    return (
                      <text
                        key={w.week_number}
                        x={x}
                        y="218"
                        textAnchor="middle"
                        fill="#000000"
                        className="text-[10px] font-mono font-semibold"
                      >
                        W{w.week_number}
                      </text>
                    );
                  })}
                </svg>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Per-Week Progress Breakdown Bars */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Milestones Breakdown</CardTitle>
            <CardDescription>
              Completion percentages for each of the 12 roadmap weeks
            </CardDescription>
          </CardHeader>
          <CardContent>
            {weeks.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-[var(--black)] text-center">
                <p className="text-[14px] text-[var(--black)]">No weekly milestones recorded yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {weeks.map((w) => {
                  const daysDone = (w.days || []).filter((d) => d.is_completed).length;
                  const pct = Math.round((daysDone / 7) * 100);
                  const isCurrent = w.week_number === curWeek;

                  return (
                    <div key={w.week_number} className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[14px] leading-[1.4]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-[var(--black)] shrink-0">
                            Week {w.week_number.toString().padStart(2, "0")}
                          </span>
                          <span className="text-[var(--black)] truncate">{w.title}</span>
                          {isCurrent && <Badge variant="indigo">Current</Badge>}
                        </div>
                        <span className="font-mono font-bold text-[var(--black)] shrink-0">{pct}%</span>
                      </div>
                      <Progress value={pct} />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Per-Skill Progress Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              Categorized Competency Progress
            </CardTitle>
            <CardDescription>
              Track your mastery across core AI Engineer capabilities
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {skills.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                <p className="text-[16px] font-bold text-[var(--black)]">No skills tracked yet</p>
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                  Add skills in the Skills section to see your category breakdown here.
                </p>
              </div>
            ) : (
              Object.entries(skillsByCategory).map(([category, catSkills]) => {
                const completedCount = catSkills.filter((s) => s.status === "Completed").length;
                const catPct = Math.round((completedCount / catSkills.length) * 100);

                return (
                  <div
                    key={category}
                    className="space-y-4 border-b border-[var(--black)] pb-6 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between text-[14px] leading-[1.4]">
                      <span className="font-bold text-[var(--black)]">{category}</span>
                      <span className="font-mono font-semibold text-[var(--black)]">
                        {completedCount} / {catSkills.length} Completed ({catPct}%)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {catSkills.map((sk) => (
                        <div
                          key={sk.id}
                          className="p-4 rounded-lg border border-[var(--black)] bg-[var(--white)] flex items-center justify-between gap-3 min-h-[48px]"
                        >
                          <div className="truncate">
                            <span className="text-[14px] font-semibold text-[var(--black)] block truncate">
                              {sk.name}
                            </span>
                            <span className="text-[12px] text-[var(--black)]">{sk.level}</span>
                          </div>
                          <Badge
                            variant={
                              sk.status === "Completed"
                                ? "success"
                                : sk.status === "In Progress"
                                ? "default"
                                : "outline"
                            }
                            className="shrink-0"
                          >
                            {sk.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
