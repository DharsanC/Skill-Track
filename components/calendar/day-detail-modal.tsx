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
      <div className="space-y-5">
        {/* Header */}
        <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo" className="font-mono tabular-nums">
                Week {weekNumber} · Day {day.day_number}
              </Badge>
              <div className="flex items-center text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                <Calendar className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                {formatDate(calculatedDate)}
              </div>
            </div>
            <h2 className="text-[20px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] mt-2">
              {day.title}
            </h2>
          </div>

          {!isReadOnly && (
            <Button
              variant={day.is_completed ? "default" : "outline"}
              size="sm"
              onClick={handleToggleDay}
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
              {day.is_completed ? "Completed" : "Mark Complete"}
            </Button>
          )}
        </div>

        {/* Concept Section */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
          <span className="text-[11px] font-bold text-[var(--accent-primary)] uppercase tracking-wider flex items-center">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
            Learning Focus &amp; Concepts
          </span>
          <p className="text-[14px] leading-[1.6] font-medium text-[var(--text-primary)] max-w-[65ch]">
            {day.concepts}
          </p>
        </div>

        {/* Problems Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Daily Problems ({(day.problems || []).length})
            </h3>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-primary)]">
              {(day.problems || []).filter((p) => p.is_solved).length} / {(day.problems || []).length} Solved
            </span>
          </div>

          {(day.problems || []).map((prob) => (
            <div
              key={prob.id}
              className={`rounded-lg p-4 space-y-3 border transition-colors duration-150 ${
                prob.is_solved
                  ? "border-[var(--status-success-border)] bg-[var(--status-success-soft)]/40"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProblem(prob)}
                      className="h-8 w-8 -ml-1 -mt-1 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                      aria-label="Toggle problem solved"
                    >
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                      )}
                    </div>
                  )}

                  <h4 className="text-[15px] font-bold leading-[1.35] text-[var(--text-primary)]">
                    Problem {prob.problem_number}: {prob.title}
                  </h4>
                </div>

                <Badge variant={prob.is_solved ? "success" : "secondary"} className="shrink-0">
                  {prob.is_solved ? "Solved" : "Pending"}
                </Badge>
              </div>

              <div className="text-[13px] leading-[1.6] space-y-2.5 pl-0 sm:pl-9">
                <p className="text-[var(--text-secondary)] max-w-[65ch]">
                  <strong className="font-semibold text-[var(--text-primary)]">Scenario:</strong> {prob.scenario}
                </p>
                <div className="p-3 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] max-w-[65ch]">
                  <strong className="font-semibold text-[var(--text-primary)]">Complete when:</strong> {prob.complete_when}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Day Notes & Reflection */}
        <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between">
            <label
              htmlFor="day-notes-textarea"
              className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center"
            >
              <FileText className="h-4 w-4 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} />
              Day Notes &amp; Reflections
            </label>
            {!isReadOnly && isSavingNotes && (
              <span className="text-[12px] font-medium text-[var(--accent-primary)]">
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
