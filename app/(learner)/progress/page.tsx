"use client";

import React from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeSkillStatus } from "@/lib/skill-status";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles } from "lucide-react";

export default function ProgressPage() {
  const { weeks, skills, isReadOnly } = useSkillTrack();

  const currentWorkingWeekNum =
    (
      weeks.find((w) => (w.days || []).some((d) => !d.is_completed)) ||
      weeks[weeks.length - 1]
    )?.week_number ?? 1;

  const skillsByCategory = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {} as Record<string, typeof skills>);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Progress & Analytics" isReadOnly={isReadOnly} />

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
                const isCurrent = w.week_number === currentWorkingWeekNum;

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
        {skills.length > 0 && (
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Object.entries(skillsByCategory).map(([category, catSkills]) => {
                const completedCount = catSkills.filter(
                  (s) => computeSkillStatus(s, weeks) === "Completed"
                ).length;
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
                      {catSkills.map((sk) => {
                        const computedStatus = computeSkillStatus(sk, weeks);
                        return (
                          <div
                            key={sk.id}
                            className="px-5 py-3 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <span className="text-[14px] font-semibold text-[var(--text-primary)] block truncate">
                                {sk.name}
                              </span>
                            </div>
                            <Badge
                              variant={computedStatus === "Completed" ? "success" : "indigo"}
                              className="shrink-0"
                            >
                              {computedStatus}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
