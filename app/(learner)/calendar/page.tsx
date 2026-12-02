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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
        <Header title="12-Week Learning Calendar" />
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl w-full mx-auto">
          <div className="p-8 rounded-lg border-2 border-dashed border-[var(--black)] text-center space-y-3 max-w-lg mx-auto mt-8">
            <CalendarDays className="h-8 w-8 mx-auto text-[var(--black)]" strokeWidth={1.75} />
            <h2 className="text-[22px] font-bold leading-[1.3] text-[var(--black)]">
              {loading ? "Loading calendar..." : "No calendar weeks available"}
            </h2>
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
      <Header title="12-Week Learning Calendar" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto space-y-8">
        {/* Week Selector Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--white)] p-4 rounded-lg border border-[var(--black)]">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {weeks.map((w) => {
              const isSelected = w.week_number === selectedWeekNum;
              const daysCompleted = (w.days || []).filter((d) => d.is_completed).length;
              return (
                <button
                  key={w.week_number}
                  onClick={() => setSelectedWeekNum(w.week_number)}
                  className={`min-h-[44px] px-4 py-2 rounded-lg text-[14px] leading-[1.4] transition-colors duration-150 shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)] ${
                    isSelected
                      ? "bg-[var(--black)] text-[var(--white)] font-semibold border border-[var(--black)]"
                      : "bg-[var(--white)] text-[var(--black)] font-medium border border-transparent hover:border-[var(--black)]"
                  }`}
                >
                  <span>Week {w.week_number}</span>
                  {daysCompleted === 7 && <CheckCircle2 className="h-4 w-4" strokeWidth={2} />}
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

        {/* Selected Week Header & Goal Banner */}
        <Card className="border-2 border-[var(--black)]">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-[65ch]">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="indigo" className="font-mono">
                    Week {currentWeek.week_number.toString().padStart(2, "0")}
                  </Badge>
                  {startDate && (
                    <span className="text-[13px] leading-[1.4] text-[var(--black)]">
                      Target Start: {formatDate(computeDayDate(startDate, currentWeek.week_number, 1))}
                    </span>
                  )}
                </div>
                <h2 className="text-[22px] font-bold leading-[1.3] tracking-tight text-[var(--black)]">
                  {currentWeek.title}
                </h2>
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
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
          </CardContent>
        </Card>

        {/* 7 Days Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(currentWeek.days || []).map((day) => {
            const calculatedDate = startDate
              ? computeDayDate(startDate, currentWeek.week_number, day.day_number)
              : "";
            const solvedCount = (day.problems || []).filter((p) => p.is_solved).length;

            return (
              <Card
                key={day.id}
                onClick={() => setActiveDayModal(day)}
                className={`cursor-pointer transition-colors duration-150 flex flex-col justify-between ${
                  day.is_completed
                    ? "border-2 border-[var(--black)] bg-[var(--white)]"
                    : "border border-[var(--black)] bg-[var(--white)] hover:border-2"
                }`}
              >
                <CardHeader className="p-6 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold font-mono text-[var(--black)]">
                      Day {day.day_number}
                    </span>
                    <Badge variant={day.is_completed ? "success" : "outline"}>
                      {day.is_completed ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                  {calculatedDate && (
                    <span className="text-[12px] leading-[1.4] text-[var(--black)]">
                      {formatDate(calculatedDate)}
                    </span>
                  )}
                </CardHeader>

                <CardContent className="p-6 pt-2 space-y-4 flex-1 flex flex-col justify-between">
                  <h4 className="text-[14px] font-semibold leading-[1.5] text-[var(--black)] line-clamp-3">
                    {day.concepts}
                  </h4>

                  <div className="space-y-2 pt-3 border-t border-[var(--black)] text-[13px] leading-[1.4]">
                    <div className="flex items-center justify-between text-[var(--black)]">
                      <span className="flex items-center">
                        <Code2 className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                        Problems
                      </span>
                      <span className="font-mono font-semibold">
                        {solvedCount} / {(day.problems || []).length} solved
                      </span>
                    </div>

                    {day.notes && (
                      <div className="text-[12px] text-[var(--black)] truncate">
                        Notes: &ldquo;{day.notes}&rdquo;
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Day 7 Card: Weekly Mini Tasks & Projects */}
          <Card
            onClick={() => setIsProjectModalOpen(true)}
            className="cursor-pointer transition-colors duration-150 border-2 border-dashed border-[var(--black)] hover:border-solid bg-[var(--white)] flex flex-col justify-between"
          >
            <CardHeader className="p-6 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-bold font-mono text-[var(--black)] flex items-center">
                  <Sparkles className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                  Day 7 Projects
                </span>
                <Badge variant="indigo">
                  {(currentWeek.projects || []).filter((p) => p.is_completed).length} / 3 Done
                </Badge>
              </div>
              {startDate && (
                <span className="text-[12px] leading-[1.4] text-[var(--black)]">
                  {formatDate(computeDayDate(startDate, currentWeek.week_number, 7))}
                </span>
              )}
            </CardHeader>

            <CardContent className="p-6 pt-2 space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <h4 className="text-[14px] font-bold leading-[1.4] text-[var(--black)]">
                  3 Hands-on Mini Tasks / Projects
                </h4>
                <ul className="text-[13px] leading-[1.5] text-[var(--black)] mt-2 space-y-1 list-disc list-inside">
                  {(currentWeek.projects || []).map((pr) => (
                    <li key={pr.id} className="truncate">
                      {pr.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[var(--black)] flex items-center justify-between text-[14px] text-[var(--black)] font-semibold">
                <span>View &amp; Submit Tasks</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        </div>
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
