"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeDayDate, formatDate } from "@/lib/utils";
import { PlanDay } from "@/lib/types";
import { DayDetailModal } from "@/components/calendar/day-detail-modal";
import { WeeklyProjectDetailModal } from "@/components/calendar/weekly-project-detail-modal";
import {
  CheckCircle2,
  FolderGit2,
  Sparkles,
  ArrowRight,
  Code2,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function CalendarContent() {
  const searchParams = useSearchParams();
  const { profile, weeks, loading } = useSkillTrack();

  const initialWeekParam = Number(searchParams.get("week")) || 1;
  const initialDayParam = Number(searchParams.get("day")) || 0;

  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(
    initialWeekParam >= 1 && initialWeekParam <= 12 ? initialWeekParam : 1
  );

  const [activeDayModal, setActiveDayModal] = useState<PlanDay | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const startDate = profile?.start_date || "";
  const currentWeek = weeks.find((w) => w.week_number === selectedWeekNum) || weeks[0];

  useEffect(() => {
    if (initialDayParam >= 1 && initialDayParam <= 6 && currentWeek?.days) {
      const targetDay = currentWeek.days.find((d) => d.day_number === initialDayParam);
      if (targetDay) {
        setActiveDayModal(targetDay);
      }
    } else if (initialDayParam === 7) {
      setIsProjectModalOpen(true);
    }
  }, [initialDayParam, currentWeek]);

  if (!currentWeek) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
        <Header title="12-Week Calendar" />
        <div className="flex-1 px-4 sm:px-8 lg:px-12 py-12 max-w-[1200px] w-full mx-auto">
          <div className="py-12 border-t-2 border-b border-[var(--black)] text-center space-y-3 max-w-lg mx-auto">
            <CalendarDays className="h-8 w-8 mx-auto text-[var(--black)]" strokeWidth={1.75} />
            <h1 className="text-[24px] font-bold leading-[1.3] text-[var(--black)]">
              {loading ? "Loading calendar..." : "No calendar weeks available"}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[var(--black)]">
              {loading
                ? "Fetching your 12-week schedule."
                : "Sign in with a seeded learner account to view your 84-day schedule."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const completedDaysInWeek = (currentWeek.days || []).filter((d) => d.is_completed).length;
  const weekProgressPct = Math.round((completedDaysInWeek / 7) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="12-Week Calendar" />

      <div className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1200px] w-full mx-auto space-y-12">
        {/* Underline Week Selector Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--black)] pb-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {weeks.map((w) => {
              const isSelected = w.week_number === selectedWeekNum;
              const daysCompleted = (w.days || []).filter((d) => d.is_completed).length;
              return (
                <button
                  key={w.week_number}
                  onClick={() => setSelectedWeekNum(w.week_number)}
                  className={`min-h-[44px] px-3 py-2 text-[14px] leading-[1.4] transition-colors duration-150 shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] ${
                    isSelected
                      ? "border-b-2 border-[var(--black)] font-bold text-[var(--black)]"
                      : "border-b-2 border-transparent font-medium text-[var(--black)] hover:underline"
                  }`}
                >
                  <span>W{w.week_number}</span>
                  {daysCompleted === 7 && <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <Button
              variant="outline"
              size="icon"
              disabled={selectedWeekNum <= 1}
              onClick={() => setSelectedWeekNum((prev) => Math.max(1, prev - 1))}
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </Button>
            <span className="text-[13px] font-mono font-semibold text-[var(--black)] px-2">
              {selectedWeekNum} / 12
            </span>
            <Button
              variant="outline"
              size="icon"
              disabled={selectedWeekNum >= 12}
              onClick={() => setSelectedWeekNum((prev) => Math.min(12, prev + 1))}
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </div>

        {/* 01: Selected Week Editorial Header */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-[65ch]">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="indigo" className="font-mono">
                  Week {currentWeek.week_number.toString().padStart(2, "0")}
                </Badge>
                {startDate && (
                  <span className="text-[13px] font-mono text-[var(--black)]">
                    Target Start: {formatDate(computeDayDate(startDate, currentWeek.week_number, 1))}
                  </span>
                )}
              </div>
              <h1 className="text-[32px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
                {currentWeek.title}
              </h1>
              <p className="text-[16px] leading-[1.6] text-[var(--black)]">
                <strong className="font-bold">Weekly Goal:</strong> {currentWeek.weekly_goal}
              </p>
              <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                <strong className="font-bold">Expected Outcome:</strong> {currentWeek.weekly_outcome}
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end justify-between shrink-0 space-y-3">
              <div className="text-[13px] font-mono font-semibold text-[var(--black)]">
                {completedDaysInWeek} / 7 days ({weekProgressPct}%)
              </div>
              <div className="w-40 h-3 rounded-lg border border-[var(--black)] bg-[var(--white)] overflow-hidden">
                <div
                  className="h-full bg-[var(--black)] transition-all duration-200"
                  style={{ width: `${weekProgressPct}%` }}
                />
              </div>
              <Button size="sm" variant="outline" onClick={() => setIsProjectModalOpen(true)}>
                <FolderGit2 className="h-4 w-4 mr-2" strokeWidth={1.75} />
                View Week Projects
              </Button>
            </div>
          </div>
        </section>

        {/* 02: Ruled 7-Day Schedule */}
        <section className="border-t-2 border-[var(--black)] pt-8 space-y-6">
          <div className="flex items-baseline gap-3">
            <span className="text-[13px] font-mono font-bold text-[var(--black)]">01</span>
            <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
              Daily Learning Schedule
            </h2>
          </div>

          <div className="border-t border-b border-[var(--black)] divide-y divide-[var(--black)]">
            {(currentWeek.days || []).map((day) => {
              const calculatedDate = startDate
                ? computeDayDate(startDate, currentWeek.week_number, day.day_number)
                : "";
              const solvedCount = (day.problems || []).filter((p) => p.is_solved).length;

              return (
                <button
                  type="button"
                  key={day.id}
                  onClick={() => setActiveDayModal(day)}
                  className="w-full text-left py-4 min-h-[56px] px-2 -mx-2 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-150 hover:bg-[var(--black)] hover:text-[var(--white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)]"
                >
                  <div className="flex items-start md:items-center gap-4 min-w-0 flex-1">
                    <div className="w-24 shrink-0">
                      <span className="text-[14px] font-bold font-mono block">
                        Day {day.day_number}
                      </span>
                      {calculatedDate && (
                        <span className="text-[12px] block">
                          {formatDate(calculatedDate)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-medium leading-[1.5] line-clamp-2 max-w-[65ch]">
                        {day.concepts}
                      </p>
                      {day.notes && (
                        <span className="text-[12px] block truncate mt-1">
                          Notes: &ldquo;{day.notes}&rdquo;
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 pl-28 md:pl-0">
                    <span className="text-[13px] font-mono flex items-center gap-1.5">
                      <Code2 className="h-4 w-4" strokeWidth={1.75} />
                      {solvedCount}/{(day.problems || []).length}
                    </span>
                    <Badge variant={day.is_completed ? "success" : "outline"}>
                      {day.is_completed ? "Completed" : "In Progress"}
                    </Badge>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Day 7: Single Deliberate Emphasis Block */}
          <button
            type="button"
            onClick={() => setIsProjectModalOpen(true)}
            className="w-full text-left rounded-lg border-2 border-[var(--black)] bg-[var(--black)] text-[var(--white)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors duration-150 hover:bg-[var(--white)] hover:text-[var(--black)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
          >
            <div className="space-y-2 max-w-[65ch]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[13px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" strokeWidth={1.75} />
                  Day 7 • Weekly Synthesis Projects
                </span>
                {startDate && (
                  <span className="text-[12px] font-mono">
                    {formatDate(computeDayDate(startDate, currentWeek.week_number, 7))}
                  </span>
                )}
              </div>
              <h3 className="text-[20px] font-bold leading-[1.3]">
                3 Hands-on Mini Tasks / Projects
              </h3>
              <p className="text-[14px] leading-[1.6]">
                {(currentWeek.projects || []).map((pr) => pr.title).join(" • ")}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0 font-mono text-[14px] font-bold">
              <span>
                {(currentWeek.projects || []).filter((p) => p.is_completed).length} / 3 Done
              </span>
              <ArrowRight className="h-5 w-5" strokeWidth={2} />
            </div>
          </button>
        </section>
      </div>

      {/* Day Detail Modal */}
      <DayDetailModal
        isOpen={!!activeDayModal}
        onClose={() => setActiveDayModal(null)}
        day={activeDayModal}
        weekNumber={currentWeek.week_number}
        calculatedDate={
          startDate
            ? computeDayDate(startDate, currentWeek.week_number, activeDayModal?.day_number || 1)
            : ""
        }
      />

      {/* Weekly Project Modal */}
      <WeeklyProjectDetailModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={currentWeek.projects || []}
        weekNumber={currentWeek.week_number}
        weekTitle={currentWeek.title}
      />
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[16px] text-[var(--black)]">
          Loading calendar...
        </div>
      }
    >
      <CalendarContent />
    </Suspense>
  );
}
