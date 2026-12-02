"use client";

import React, { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PlanDay, Problem, WeeklyProject } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  CheckCircle2,
  Circle,
  FileText,
  Calendar,
  Sparkles,
} from "lucide-react";

interface DayDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  day: PlanDay | null;
  weekNumber: number;
  calculatedDate: string;
  isReadOnly?: boolean;
}

export function DayDetailModal({
  isOpen,
  onClose,
  day,
  weekNumber,
  calculatedDate,
  isReadOnly = false,
}: DayDetailModalProps) {
  const { toggleProblemSolved, toggleDayCompleted, updateDayNotes } = useSkillTrack();
  const { success, error } = useToast();

  const [notes, setNotes] = useState(day?.notes || "");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (day) {
      setNotes(day.notes || "");
    }
  }, [day]);

  if (!day) return null;

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isReadOnly) return;
    const newNotes = e.target.value;
    setNotes(newNotes);
    setIsSavingNotes(true);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      const ok = await updateDayNotes(day.id, newNotes);
      setIsSavingNotes(false);
      if (!ok) {
        error("Failed to save notes");
      }
    }, 800);
  };

  const handleToggleProblem = async (prob: Problem) => {
    if (isReadOnly) return;
    const ok = await toggleProblemSolved(prob.id, !prob.is_solved);
    if (ok) {
      success(
        prob.is_solved ? "Marked as unsolved" : "Problem solved!",
        prob.title
      );
    }
  };

  const handleToggleDay = async () => {
    if (isReadOnly) return;
    const nextState = !day.is_completed;
    const ok = await toggleDayCompleted(day.id, nextState);
    if (ok) {
      success(
        nextState ? "Day completed!" : "Day marked incomplete",
        `Week ${weekNumber} Day ${day.day_number}`
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-2xl"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="indigo" className="font-mono">
                Week {weekNumber} • Day {day.day_number}
              </Badge>
              <div className="flex items-center text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 mr-1" />
                {formatDate(calculatedDate)}
              </div>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground mt-1.5">
              {day.title}
            </h2>
          </div>

          {!isReadOnly && (
            <Button
              variant={day.is_completed ? "default" : "outline"}
              size="sm"
              onClick={handleToggleDay}
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              {day.is_completed ? "Completed" : "Mark Day Complete"}
            </Button>
          )}
        </div>

        {/* Concept Section */}
        <div className="rounded-xl bg-surface-alt/60 border border-border p-4 space-y-2">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-foreground" />
            Learning Focus &amp; Concepts
          </span>
          <p className="text-sm font-medium text-foreground leading-relaxed">
            {day.concepts}
          </p>
        </div>

        {/* Problems Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Daily Problems ({(day.problems || []).length})
            </h3>
            <span className="text-xs font-mono text-muted-foreground">
              {(day.problems || []).filter((p) => p.is_solved).length} / {(day.problems || []).length} Solved
            </span>
          </div>

          {(day.problems || []).map((prob) => (
            <div
              key={prob.id}
              className={`rounded-xl border transition-all duration-200 p-4 space-y-3 ${
                prob.is_solved
                  ? "bg-surface-alt/40 border-border-strong"
                  : "bg-card border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProblem(prob)}
                      className="mt-0.5 text-muted-foreground hover:text-foreground transition-colors duration-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Toggle problem solved"
                    >
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-foreground" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-foreground" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-semibold text-foreground">
                      Problem {prob.problem_number}: {prob.title}
                    </h4>
                  </div>
                </div>

                <Badge variant={prob.is_solved ? "success" : "outline"} className="shrink-0 text-[11px]">
                  {prob.is_solved ? "Solved" : "Pending"}
                </Badge>
              </div>

              {/* Scenario */}
              <div className="text-xs space-y-2 pl-8">
                <div className="text-text-secondary leading-relaxed">
                  <strong className="text-foreground font-semibold">Scenario:</strong> {prob.scenario}
                </div>
                <div className="text-text-secondary bg-surface-alt/50 p-2.5 rounded-lg border border-border leading-relaxed">
                  <strong className="text-foreground font-semibold">Complete when:</strong> {prob.complete_when}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Day Notes & Reflection */}
        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center">
              <FileText className="h-3.5 w-3.5 mr-1.5 text-foreground" />
              Day Notes &amp; Reflections
            </label>
            {!isReadOnly && isSavingNotes && (
              <span className="text-[11px] text-foreground font-medium animate-pulse">
                Saving notes...
              </span>
            )}
          </div>

          <Textarea
            placeholder={
              isReadOnly
                ? "No notes entered for this day."
                : "Record your approach, debugging observations, edge cases tested, or learnings..."
            }
            value={notes}
            onChange={handleNotesChange}
            disabled={isReadOnly}
            className="min-h-[90px] text-xs resize-y"
          />
        </div>
      </div>
    </Modal>
  );
}
