"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { computeDayDate, formatDate } from "@/lib/utils";
import { PlanDay, Problem } from "@/lib/types";
import { DayDetailModal } from "@/components/calendar/day-detail-modal";
import { WeeklyProjectDetailModal } from "@/components/calendar/weekly-project-detail-modal";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  FolderGit2,
  Sparkles,
  ArrowRight,
  Code2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function CalendarContent() {
  const searchParams = useSearchParams();
  const { profile, weeks } = useSkillTrack();

  const initialWeekParam = Number(searchParams.get("week")) || 1;
  const initialDayParam = Number(searchParams.get("day")) || 0;

  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(
    initialWeekParam >= 1 && initialWeekParam <= 12 ? initialWeekParam : 1
  );

  const [activeDayModal, setActiveDayModal] = useState<PlanDay | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const startDate = profile?.start_date || new Date().toISOString().split("T")[0];
  const currentWeek = weeks.find((w) => w.week_number === selectedWeekNum) || weeks[0];

  // Auto-open modal if specified in query params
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

  if (!currentWeek) return null;

  const completedDaysInWeek = (currentWeek.days || []).filter((d) => d.is_completed).length;
  const weekProgressPct = Math.round((completedDaysInWeek / 7) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="12-Week Learning Calendar" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Week Selector Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-2 sm:p-3 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {weeks.map((w) => {
              const isSelected = w.week_number === selectedWeekNum;
              const daysCompleted = (w.days || []).filter((d) => d.is_completed).length;
              return (
                <button
                  key={w.week_number}
                  onClick={() => setSelectedWeekNum(w.week_number)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 flex items-center space-x-1.5 ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-sm shadow-indigo-500/20 font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span>Week {w.week_number}</span>
                  {daysCompleted === 7 && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
            <Button
              variant="outline"
              size="icon"
              disabled={selectedWeekNum <= 1}
              onClick={() => setSelectedWeekNum((prev) => Math.max(1, prev - 1))}
              className="h-8 w-8"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-mono text-muted-foreground px-1">
              {selectedWeekNum} of 12
            </span>
            <Button
              variant="outline"
              size="icon"
              disabled={selectedWeekNum >= 12}
              onClick={() => setSelectedWeekNum((prev) => Math.min(12, prev + 1))}
              className="h-8 w-8"
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Selected Week Header & Goal Banner */}
        <Card className="border-border/80 overflow-hidden bg-gradient-to-r from-card via-card to-indigo-50/20 dark:to-indigo-950/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center space-x-2">
                  <Badge variant="indigo" className="font-mono text-xs">
                    Week {currentWeek.week_number.toString().padStart(2, "0")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    Target Start: {formatDate(computeDayDate(startDate, currentWeek.week_number, 1))}
                  </span>
                </div>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  {currentWeek.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  <strong className="text-foreground font-medium">Weekly Goal:</strong> {currentWeek.weekly_goal}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  <strong className="text-foreground font-medium">Expected Outcome:</strong> {currentWeek.weekly_outcome}
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end justify-between shrink-0 space-y-2">
                <div className="text-xs text-muted-foreground font-mono">
                  {completedDaysInWeek} / 7 days completed ({weekProgressPct}%)
                </div>
                <div className="w-36 h-2 bg-secondary/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-500 rounded-full"
                    style={{ width: `${weekProgressPct}%` }}
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsProjectModalOpen(true)}
                  className="mt-2 text-xs"
                >
                  <FolderGit2 className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
                  View Week Projects
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 7 Days Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Days 1 to 6 (Learning Days) */}
          {(currentWeek.days || []).map((day) => {
            const calculatedDate = computeDayDate(startDate, currentWeek.week_number, day.day_number);
            const solvedCount = (day.problems || []).filter((p) => p.is_solved).length;

            return (
              <Card
                key={day.id}
                onClick={() => setActiveDayModal(day)}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:border-primary/50 flex flex-col justify-between ${
                  day.is_completed
                    ? "border-emerald-500/30 bg-emerald-500/[0.02]"
                    : "border-border/80 bg-card"
                }`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold font-mono text-indigo-600 dark:text-indigo-400">
                      Day {day.day_number}
                    </span>
                    <Badge variant={day.is_completed ? "success" : "outline"} className="text-[10px] py-0 px-1.5">
                      {day.is_completed ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(calculatedDate)}
                  </span>
                </CardHeader>

                <CardContent className="p-4 pt-1 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-semibold text-foreground line-clamp-2 leading-snug">
                      {day.concepts}
                    </h4>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-border/50 text-[11px]">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="flex items-center">
                        <Code2 className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                        Problems
                      </span>
                      <span className="font-mono font-medium text-foreground">
                        {solvedCount} / {(day.problems || []).length} solved
                      </span>
                    </div>

                    {day.notes && (
                      <div className="text-[10px] text-muted-foreground truncate italic">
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
            className="cursor-pointer transition-all duration-200 hover:shadow-md hover:border-indigo-500/50 border-indigo-200/60 dark:border-indigo-900/60 bg-gradient-to-b from-card to-indigo-50/20 dark:to-indigo-950/20 flex flex-col justify-between"
          >
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold font-mono text-indigo-600 dark:text-indigo-400 flex items-center">
                  <Sparkles className="h-3.5 w-3.5 mr-1 text-indigo-500" />
                  Day 7 Projects
                </span>
                <Badge variant="indigo" className="text-[10px] py-0 px-1.5">
                  {(currentWeek.projects || []).filter((p) => p.is_completed).length} / 3 Done
                </Badge>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {formatDate(computeDayDate(startDate, currentWeek.week_number, 7))}
              </span>
            </CardHeader>

            <CardContent className="p-4 pt-1 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-semibold text-foreground">
                  3 Hands-on Mini Tasks / Projects
                </h4>
                <ul className="text-[11px] text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                  {(currentWeek.projects || []).map((pr) => (
                    <li key={pr.id} className="truncate">
                      {pr.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-xs text-primary font-medium">
                <span>View & Submit Tasks</span>
                <ArrowRight className="h-3.5 w-3.5" />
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
        calculatedDate={computeDayDate(
          startDate,
          currentWeek.week_number,
          activeDayModal?.day_number || 1
        )}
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
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading calendar...</div>}>
      <CalendarContent />
    </Suspense>
  );
}
