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
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="Progress & Analytics" />

      <div className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1200px] w-full mx-auto space-y-12 lg:space-y-16">
        {/* Page Heading */}
        <section className="space-y-2 max-w-[65ch]">
          <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.2] tracking-tight text-[var(--black)]">
            Progress &amp; Analytics
          </h1>
          <p className="text-[16px] leading-[1.6] text-[var(--black)]">
            Track your 84-day completion pace, problem-solving consistency, and competency growth.
          </p>
        </section>

        {/* 01: Top Summary Figures */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCard
            title="Overall Completion"
            value={`${overallPercentage}%`}
            subtitle={`${completedDays} of 84 days`}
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
            icon={Code2}
          />
          <StatCard
            title="Weekly Projects"
            value={`${completedProjects}/36`}
            subtitle={`${totalProjects - completedProjects} remaining`}
            icon={Award}
          />
        </section>

        {/* 02: Completion Trajectory Chart */}
        <section className="border-t-2 border-[var(--black)] pt-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-[13px] font-mono font-bold text-[var(--black)]">01</span>
                <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)] flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" strokeWidth={1.75} />
                  12-Week Completion Trajectory
                </h2>
              </div>
              <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
                Cumulative completed days compared against the target 84-day roadmap pace.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[13px] font-medium text-[var(--black)] shrink-0">
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[var(--black)] inline-block" /> Target Pace
              </span>
              <span className="flex items-center gap-2 font-bold">
                <span className="w-4 border-t-2 border-[var(--black)] inline-block" /> Your Progress
              </span>
            </div>
          </div>

          {weeks.length === 0 ? (
            <div className="py-12 border-t border-b border-[var(--black)] text-center space-y-2">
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
        </section>

        {/* 03: Weekly Milestones Breakdown */}
        <section className="border-t-2 border-[var(--black)] pt-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-[13px] font-mono font-bold text-[var(--black)]">02</span>
              <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
                Weekly Milestones Breakdown
              </h2>
            </div>
            <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
              Completion percentage for each of the 12 roadmap weeks.
            </p>
          </div>

          {weeks.length === 0 ? (
            <p className="text-[14px] text-[var(--black)]">No weekly milestones recorded yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              {weeks.map((w) => {
                const daysDone = (w.days || []).filter((d) => d.is_completed).length;
                const pct = Math.round((daysDone / 7) * 100);
                const isCurrent = w.week_number === curWeek;

                return (
                  <div key={w.week_number} className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[14px] leading-[1.4]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[var(--black)] shrink-0">
                          W{w.week_number.toString().padStart(2, "0")}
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
        </section>

        {/* 04: Categorized Competency Progress (Ruled Rows) */}
        <section className="border-t-2 border-[var(--black)] pt-8 space-y-8">
          <div className="space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-[13px] font-mono font-bold text-[var(--black)]">03</span>
              <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)] flex items-center gap-2">
                <Sparkles className="h-5 w-5" strokeWidth={1.75} />
                Categorized Competency Progress
              </h2>
            </div>
            <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
              Mastery status across your tracked AI Engineer skill categories.
            </p>
          </div>

          {skills.length === 0 ? (
            <div className="py-12 border-t border-b border-[var(--black)] text-center space-y-2">
              <p className="text-[16px] font-bold text-[var(--black)]">No skills tracked yet</p>
              <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                Add skills in the Skills section to see your category breakdown here.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.entries(skillsByCategory).map(([category, catSkills]) => {
                const completedCount = catSkills.filter((s) => s.status === "Completed").length;
                const catPct = Math.round((completedCount / catSkills.length) * 100);

                return (
                  <div key={category} className="space-y-3">
                    <div className="flex items-center justify-between text-[14px] leading-[1.4]">
                      <h3 className="text-[18px] font-bold text-[var(--black)]">{category}</h3>
                      <span className="font-mono font-semibold text-[var(--black)]">
                        {completedCount} / {catSkills.length} ({catPct}%)
                      </span>
                    </div>

                    <div className="border-t border-b border-[var(--black)] divide-y divide-[var(--black)]">
                      {catSkills.map((sk) => (
                        <div
                          key={sk.id}
                          className="py-4 min-h-[56px] flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <span className="text-[16px] font-semibold text-[var(--black)] block truncate">
                              {sk.name}
                            </span>
                            <span className="text-[12px] font-mono text-[var(--black)]">{sk.level}</span>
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
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
