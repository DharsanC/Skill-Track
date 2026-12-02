"use client";

import React, { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PlanDay, Problem } from "@/lib/types";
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
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="border-b-2 border-[var(--black)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo" className="font-mono">
                Week {weekNumber} • Day {day.day_number}
              </Badge>
              <div className="flex items-center text-[13px] text-[var(--black)]">
                <Calendar className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                {formatDate(calculatedDate)}
              </div>
            </div>
            <h2 className="text-[22px] font-bold leading-[1.3] tracking-tight text-[var(--black)] mt-2">
              {day.title}
            </h2>
          </div>

          {!isReadOnly && (
            <Button
              variant={day.is_completed ? "default" : "outline"}
              size="sm"
              onClick={handleToggleDay}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" strokeWidth={1.75} />
              {day.is_completed ? "Completed" : "Mark Day Complete"}
            </Button>
          )}
        </div>

        {/* Concept Section */}
        <div className="rounded-lg border border-[var(--black)] bg-[var(--white)] p-6 space-y-2">
          <span className="text-[12px] font-bold text-[var(--black)] uppercase tracking-wider flex items-center">
            <Sparkles className="h-4 w-4 mr-2" strokeWidth={1.75} />
            Learning Focus &amp; Concepts
          </span>
          <p className="text-[16px] leading-[1.6] font-medium text-[var(--black)] max-w-[65ch]">
            {day.concepts}
          </p>
        </div>

        {/* Problems Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-[var(--black)] uppercase tracking-wider">
              Daily Problems ({(day.problems || []).length})
            </h3>
            <span className="text-[13px] font-mono font-semibold text-[var(--black)]">
              {(day.problems || []).filter((p) => p.is_solved).length} / {(day.problems || []).length} Solved
            </span>
          </div>

          {(day.problems || []).map((prob) => (
            <div
              key={prob.id}
              className={`rounded-lg p-6 space-y-4 transition-colors duration-150 ${
                prob.is_solved
                  ? "border-2 border-[var(--black)] bg-[var(--white)]"
                  : "border border-[var(--black)] bg-[var(--white)]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProblem(prob)}
                      className="min-h-[44px] min-w-[44px] -ml-2 -mt-2 flex items-center justify-center rounded-lg text-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)]"
                      aria-label="Toggle problem solved"
                    >
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5" strokeWidth={1.75} />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--black)]" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--black)]" strokeWidth={1.75} />
                      )}
                    </div>
                  )}

                  <div>
                    <h4 className="text-[16px] font-bold leading-[1.3] text-[var(--black)]">
                      Problem {prob.problem_number}: {prob.title}
                    </h4>
                  </div>
                </div>

                <Badge variant={prob.is_solved ? "success" : "outline"} className="shrink-0">
                  {prob.is_solved ? "Solved" : "Pending"}
                </Badge>
              </div>

              <div className="text-[14px] leading-[1.6] space-y-3">
                <p className="text-[var(--black)] max-w-[65ch]">
                  <strong className="font-bold">Scenario:</strong> {prob.scenario}
                </p>
                <div className="p-4 rounded-lg border border-dashed border-[var(--black)] text-[var(--black)] max-w-[65ch]">
                  <strong className="font-bold">Complete when:</strong> {prob.complete_when}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Day Notes & Reflection */}
        <div className="space-y-2 pt-4 border-t border-[var(--black)]">
          <div className="flex items-center justify-between">
            <label
              htmlFor="day-notes-textarea"
              className="text-[14px] font-bold text-[var(--black)] flex items-center"
            >
              <FileText className="h-4 w-4 mr-2" strokeWidth={1.75} />
              Day Notes &amp; Reflections
            </label>
            {!isReadOnly && isSavingNotes && (
              <span className="text-[12px] font-semibold text-[var(--black)]">
                Saving notes...
              </span>
            )}
          </div>

          <Textarea
            id="day-notes-textarea"
            placeholder={
              isReadOnly
                ? "No notes entered for this day."
                : "Record your approach, debugging observations, edge cases tested, or learnings..."
            }
            value={notes}
            onChange={handleNotesChange}
            disabled={isReadOnly}
            className="resize-y"
          />
        </div>
      </div>
    </Modal>
  );
}
