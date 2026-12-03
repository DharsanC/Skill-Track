"use client";

import React from "react";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeCurrentWeekAndDay } from "@/lib/utils";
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
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Progress & Analytics" />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Heading */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
            Progress &amp; Analytics
          </h1>
          <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)] mt-1.5 max-w-[65ch]">
            Track your 84-day completion pace, problem-solving consistency, and competency growth.
          </p>
        </section>

        {/* Top Summary Figures */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Overall Completion"
            value={`${overallPercentage}%`}
            subtitle={`${completedDays} of 84 days`}
            progressValue={overallPercentage}
            icon={TrendingUp}
          />
          <StatCard
            title="Learning Streak"
            value={`${currentStreak}d`}
            subtitle={`Best streak: ${maxStreak} days`}
            icon={Flame}
          />
          <StatCard
            title="Problems Solved"
            value={`${solvedProblems}/144`}
            subtitle={`${Math.round((solvedProblems / totalProblems) * 100)}% solved`}
            progressValue={(solvedProblems / totalProblems) * 100}
            icon={Code2}
          />
          <StatCard
            title="Weekly Projects"
            value={`${completedProjects}/36`}
            subtitle={`${totalProjects - completedProjects} remaining`}
            progressValue={(completedProjects / totalProjects) * 100}
            icon={Award}
          />
        </section>

        {/* Completion Trajectory Chart */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
                12-Week Completion Trajectory
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] max-w-[65ch]">
                Cumulative completed days compared against the target 84-day roadmap pace.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-medium text-[var(--text-secondary)] shrink-0">
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[var(--text-muted)] inline-block" /> Target Pace
              </span>
              <span className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <span className="w-4 border-t-2 border-[var(--accent-primary)] inline-block" /> Your Progress
              </span>
            </div>
          </div>

          {weeks.length === 0 ? (
            <div className="py-10 text-center space-y-1.5 border-t border-[var(--border-subtle)]">
              <p className="text-[15px] font-bold text-[var(--text-primary)]">No trajectory data yet</p>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Sign in with a seeded account to track your 12-week completion curve.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full overflow-x-auto">
              <svg className="w-full h-full min-w-[440px]" viewBox="0 0 600 225" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="progressArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {[0, 50, 100, 150, 200].map((y, idx) => (
                  <line
                    key={idx}
                    x1="40"
                    y1={y + 10}
                    x2="580"
                    y2={y + 10}
                    stroke="var(--border-subtle)"
                    strokeDasharray="3 5"
                    strokeWidth="1"
                  />
                ))}

                <line
                  x1="40"
                  y1="210"
                  x2="580"
                  y2="10"
                  stroke="var(--text-muted)"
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
                      <polygon points={areaPoints.join(" ")} fill="url(#progressArea)" />
                      <polyline
                        points={`40,210 ${points.join(" ")}`}
                        fill="none"
                        stroke="var(--accent-primary)"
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
                            fill="var(--accent-primary)"
                            stroke="var(--bg-surface)"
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
                      y="221"
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      className="text-[10px] font-mono font-semibold"
                    >
                      W{w.week_number}
                    </text>
                  );
                })}
              </svg>
            </div>
          )}
        </section>

        {/* Weekly Milestones Breakdown */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
              Weekly Milestones Breakdown
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Completion percentage for each of the 12 roadmap weeks.
            </p>
          </div>

          {weeks.length === 0 ? (
            <p className="text-[13px] text-[var(--text-secondary)]">No weekly milestones recorded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
              {weeks.map((w) => {
                const daysDone = (w.days || []).filter((d) => d.is_completed).length;
                const pct = Math.round((daysDone / 7) * 100);
                const isCurrent = w.week_number === curWeek;

                return (
                  <div key={w.week_number} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono tabular-nums font-bold text-[var(--text-primary)] shrink-0">
                          W{w.week_number.toString().padStart(2, "0")}
                        </span>
                        <span className="text-[var(--text-secondary)] truncate">{w.title}</span>
                        {isCurrent && <Badge variant="indigo">Current</Badge>}
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                        {pct}%
                      </span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Categorized Competency Progress */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
              Categorized Competency Progress
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Mastery status across your tracked AI Engineer skill categories.
            </p>
          </div>

          {skills.length === 0 ? (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-1.5 shadow-sm">
              <p className="text-[15px] font-bold text-[var(--text-primary)]">No skills tracked yet</p>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Add skills in the Skills section to see your category breakdown here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Object.entries(skillsByCategory).map(([category, catSkills]) => {
                const completedCount = catSkills.filter((s) => s.status === "Completed").length;
                const catPct = Math.round((completedCount / catSkills.length) * 100);

                return (
                  <div
                    key={category}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden"
                  >
                    <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 flex items-center justify-between">
                      <h3 className="text-[14px] font-bold text-[var(--text-primary)]">{category}</h3>
                      <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-secondary)]">
                        {completedCount}/{catSkills.length} ({catPct}%)
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border-subtle)]">
                      {catSkills.map((sk) => (
                        <div
                          key={sk.id}
                          className="px-5 py-3 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <span className="text-[14px] font-semibold text-[var(--text-primary)] block truncate">
                              {sk.name}
                            </span>
                            <span className="text-[11px] font-mono text-[var(--text-muted)]">
                              {sk.level}
                            </span>
                          </div>
                          <Badge
                            variant={
                              sk.status === "Completed"
                                ? "success"
                                : sk.status === "In Progress"
                                ? "indigo"
                                : "secondary"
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
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
