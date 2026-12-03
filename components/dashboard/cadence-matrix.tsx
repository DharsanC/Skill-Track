"use client";

import React from "react";
import Link from "next/link";
import { PlanWeek } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CadenceMatrixProps {
  weeks: PlanWeek[];
  currentWeek: number;
  currentDay: number;
  basePath?: string;
}

export function CadenceMatrix({
  weeks,
  currentWeek,
  currentDay,
  basePath = "",
}: CadenceMatrixProps) {
  if (weeks.length === 0) return null;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
            84-Day Cadence Matrix
          </h2>
          <p className="text-[12px] text-[var(--text-secondary)]">
            12 weeks × 7 days — click any day to jump directly into that week&apos;s workspace.
          </p>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-medium text-[var(--text-secondary)] shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--status-success)]" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/30" />
            Today
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--bg-muted)] border border-[var(--border-strong)]" />
            Remaining
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="grid grid-cols-12 gap-2 min-w-[600px]">
          {weeks.map((week) => {
            const days = [...(week.days || [])].sort((a, b) => a.day_number - b.day_number);
            const isCurrentWeek = week.week_number === currentWeek;

            return (
              <div key={week.id || week.week_number} className="space-y-1.5">
                <div
                  className={cn(
                    "text-[11px] font-mono tabular-nums text-center font-semibold",
                    isCurrentWeek ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"
                  )}
                >
                  W{week.week_number.toString().padStart(2, "0")}
                </div>
                <div className="grid grid-rows-7 gap-1">
                  {Array.from({ length: 7 }, (_, idx) => {
                    const dayNum = idx + 1;
                    const dayObj = days.find((d) => d.day_number === dayNum);
                    const isCompleted = dayObj?.is_completed ?? false;
                    const isToday = isCurrentWeek && dayNum === currentDay;

                    return (
                      <Link
                        key={dayNum}
                        href={`${basePath}/calendar?week=${week.week_number}&day=${dayNum}`}
                        title={`Week ${week.week_number}, Day ${dayNum}${isCompleted ? " (Completed)" : isToday ? " (Today)" : ""}`}
                        aria-label={`Week ${week.week_number} Day ${dayNum}`}
                        className={cn(
                          "h-4 w-full rounded-[3px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]",
                          isCompleted
                            ? "bg-[var(--status-success)] hover:opacity-85"
                            : isToday
                            ? "bg-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/35 hover:bg-[var(--accent-primary-hover)]"
                            : "bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]"
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
