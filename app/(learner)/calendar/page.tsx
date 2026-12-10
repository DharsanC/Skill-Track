"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeDayDate, formatDate } from "@/lib/utils";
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
import { Progress } from "@/components/ui/progress";

function CalendarContent() {
  const searchParams = useSearchParams();
  const { profile, weeks, loading, isReadOnly } = useSkillTrack();

  const initialWeekParam = Number(searchParams.get("week")) || 1;
  const initialDayParam = Number(searchParams.get("day")) || 0;

  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(
    initialWeekParam >= 1 && initialWeekParam <= 12 ? initialWeekParam : 1
  );

  const [activeDayNumber, setActiveDayNumber] = useState<number | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const didAutoOpenKeyRef = useRef<string>("");

  const startDate = profile?.start_date || "";
  const currentWeek = weeks.find((w) => w.week_number === selectedWeekNum) || weeks[0];

  useEffect(() => {
    if (initialWeekParam >= 1 && initialWeekParam <= 12) {
      setSelectedWeekNum(initialWeekParam);
    }
  }, [initialWeekParam]);

  useEffect(() => {
    const targetKey = `${initialWeekParam}-${initialDayParam}`;
    if (didAutoOpenKeyRef.current === targetKey || !currentWeek?.days) return;
    if (currentWeek.week_number !== initialWeekParam && weeks.some((w) => w.week_number === initialWeekParam)) {
      return;
    }
    if (initialDayParam >= 1 && initialDayParam <= 6) {
      const targetDay = currentWeek.days.find((d) => d.day_number === initialDayParam);
      if (targetDay) {
        didAutoOpenKeyRef.current = targetKey;
        setActiveDayNumber(targetDay.day_number);
      }
    } else if (initialDayParam === 7) {
      didAutoOpenKeyRef.current = targetKey;
      setIsProjectModalOpen(true);
    }
  }, [initialWeekParam, initialDayParam, currentWeek, weeks]);

  if (!currentWeek) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Header title="12-Week Calendar" isReadOnly={isReadOnly} />
        <div className="flex-1 px-4 sm:px-8 lg:px-10 py-12 max-w-[1280px] w-full mx-auto">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-3 max-w-lg mx-auto shadow-sm">
            <CalendarDays className="h-8 w-8 mx-auto text-[var(--text-muted)]" strokeWidth={1.75} />
            <h1 className="text-[20px] font-bold text-[var(--text-primary)]">
              {loading ? "Loading calendar..." : "No calendar weeks available"}
            </h1>
            <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              {loading
                ? "Fetching your 12-week schedule."
                : "Sign in with a seeded learner account to view your 84-day schedule."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const dailyDays = (currentWeek.days || []).filter((d) => d.day_number >= 1 && d.day_number <= 6);
  const day7 = (currentWeek.days || []).find((d) => d.day_number === 7) || null;
  const activeDayModal =
    activeDayNumber !== null
      ? dailyDays.find((d) => d.day_number === activeDayNumber) || null
      : null;

  const completedDaysInWeek = (currentWeek.days || []).filter((d) => d.is_completed).length;
  const weekProgressPct = Math.round((completedDaysInWeek / 7) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="12-Week Calendar" isReadOnly={isReadOnly} />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Week Selector Bar */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {weeks.map((w) => {
              const isSelected = w.week_number === selectedWeekNum;
              const daysCompleted = (w.days || []).filter((d) => d.is_completed).length;
              return (
                <button
                  key={w.week_number}
                  onClick={() => setSelectedWeekNum(w.week_number)}
                  className={`h-9 px-3 rounded-md text-[13px] font-mono tabular-nums transition-colors duration-150 shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    isSelected
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-semibold shadow-sm"
                      : "text-[var(--text-secondary)] font-medium hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>W{w.week_number}</span>
                  {daysCompleted === 7 && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        isSelected ? "text-white" : "text-[var(--status-success)]"
                      }`}
                      strokeWidth={2}
                    />
                  )}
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
            <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-secondary)] px-1.5">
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

        {/* Selected Week Header */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-[68ch]">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="indigo" className="font-mono tabular-nums">
                  Week {currentWeek.week_number.toString().padStart(2, "0")}
                </Badge>
                {startDate && (
                  <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                    Starts {formatDate(computeDayDate(startDate, currentWeek.week_number, 1))}
                  </span>
                )}
              </div>
              <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
                {currentWeek.title}
              </h1>
            </div>

            <div className="flex flex-col items-start md:items-end justify-between shrink-0 space-y-3 min-w-[180px]">
              <div className="text-[13px] font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                {completedDaysInWeek} / 7 days ({weekProgressPct}%)
              </div>
              <Progress value={weekProgressPct} className="w-44 h-2" />
              <Button size="sm" variant="outline" onClick={() => setIsProjectModalOpen(true)}>
                <FolderGit2 className="h-3.5 w-3.5 mr-2" strokeWidth={1.75} />
                View Week Projects
              </Button>
            </div>
          </div>
        </section>

        {/* Daily Learning Schedule (Day 1 to Day 6 only; Day 7 lives in Weekly Synthesis below) */}
        <section className="space-y-4">
          <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
            Daily Learning Schedule
          </h2>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm divide-y divide-[var(--border-subtle)] overflow-hidden">
            {dailyDays.map((day) => {
              const calculatedDate = startDate
                ? computeDayDate(startDate, currentWeek.week_number, day.day_number)
                : "";
              const solvedCount = (day.problems || []).filter((p) => p.is_solved).length;

              return (
                <button
                  type="button"
                  key={day.id}
                  onClick={() => setActiveDayNumber(day.day_number)}
                  className="group w-full text-left px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors duration-150 hover:bg-[var(--bg-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-primary)]"
                >
                  <div className="flex items-start md:items-center gap-4 min-w-0 flex-1">
                    <div className="w-24 shrink-0">
                      <span className="text-[13px] font-bold font-mono tabular-nums text-[var(--text-primary)] block">
                        Day {day.day_number}
                      </span>
                      {calculatedDate && (
                        <span className="text-[12px] text-[var(--text-muted)] block">
                          {formatDate(calculatedDate)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] sm:text-[15px] font-medium leading-[1.5] text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors line-clamp-2 max-w-[65ch]">
                        {day.concepts || "No concept added yet."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pl-28 md:pl-0">
                    <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)] flex items-center gap-1.5">
                      <Code2 className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.75} />
                      {solvedCount}/{(day.problems || []).length}
                    </span>
                    <Badge variant={day.is_completed ? "success" : "secondary"}>
                      {day.is_completed ? "Completed" : "In Progress"}
                    </Badge>
                    <ArrowRight
                      className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all"
                      strokeWidth={1.75}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Day 7: Weekly Synthesis Projects */}
          <button
            type="button"
            onClick={() => setIsProjectModalOpen(true)}
            className="group w-full text-left rounded-lg border border-[var(--accent-primary)]/30 bg-[var(--accent-primary-soft)] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm transition-all duration-150 hover:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
          >
            <div className="space-y-1.5 max-w-[65ch]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[12px] font-mono font-bold uppercase tracking-wider text-[var(--accent-primary)] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                  Day 7 · Weekly Synthesis Projects
                </span>
                {startDate && (
                  <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                    {formatDate(computeDayDate(startDate, currentWeek.week_number, 7))}
                  </span>
                )}
              </div>
              <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--text-primary)]">
                {(currentWeek.projects || []).length} Hands-on Mini Tasks / Projects
              </h3>
              <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                {(currentWeek.projects || []).length > 0
                  ? (currentWeek.projects || []).map((pr) => pr.title).join(" · ")
                  : "No tasks added yet."}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-[13px] font-bold text-[var(--accent-primary)]">
              <span>
                {(currentWeek.projects || []).filter((p) => p.is_completed).length} /{" "}
                {(currentWeek.projects || []).length} Done
              </span>
              <ArrowRight
                className="h-4 w-4 group-hover:translate-x-0.5 transition-transform"
                strokeWidth={2}
              />
            </div>
          </button>
        </section>
      </div>

      {/* Day Detail Modal (Day 1 to Day 6) */}
      <DayDetailModal
        isOpen={!!activeDayModal}
        onClose={() => setActiveDayNumber(null)}
        day={activeDayModal}
        weekNumber={currentWeek.week_number}
        calculatedDate={
          startDate
            ? computeDayDate(startDate, currentWeek.week_number, activeDayModal?.day_number || 1)
            : ""
        }
        isReadOnly={isReadOnly}
      />

      {/* Weekly Project Modal (Day 7) */}
      <WeeklyProjectDetailModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={currentWeek.projects || []}
        weekId={currentWeek.id}
        weekNumber={currentWeek.week_number}
        weekTitle={currentWeek.title}
        day7={day7}
        calculatedDate={
          startDate ? computeDayDate(startDate, currentWeek.week_number, 7) : ""
        }
        isReadOnly={isReadOnly}
      />
    </div>
  );
}

export default function CalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[15px] text-[var(--text-secondary)]">
          Loading calendar...
        </div>
      }
    >
      <CalendarContent />
    </Suspense>
  );
}
