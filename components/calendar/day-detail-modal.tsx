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
  Code2,
  FileText,
  BookmarkPlus,
  Calendar,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface DayDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  day: PlanDay | null;
  weekNumber: number;
  calculatedDate: string;
  isReadOnly?: boolean;
  onOpenEvidenceModal?: (problem: Problem) => void;
}

export function DayDetailModal({
  isOpen,
  onClose,
  day,
  weekNumber,
  calculatedDate,
  isReadOnly = false,
  onOpenEvidenceModal,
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
            <div className="flex items-center space-x-2">
              <Badge variant="indigo" className="font-mono">
                Week {weekNumber} • Day {day.day_number}
              </Badge>
              <div className="flex items-center text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 mr-1" />
                {formatDate(calculatedDate)}
              </div>
            </div>
            <h2 className="text-lg font-bold tracking-tight text-foreground mt-1">
              {day.title}
            </h2>
          </div>

          {!isReadOnly && (
            <Button
              variant={day.is_completed ? "default" : "outline"}
              size="sm"
              onClick={handleToggleDay}
              className={day.is_completed ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              {day.is_completed ? "Completed" : "Mark Day Complete"}
            </Button>
          )}
        </div>

        {/* Concept Section from PDF */}
        <div className="rounded-xl bg-muted/40 border border-border p-4 space-y-2">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
            Learning Focus & Concepts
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
            <span className="text-xs text-muted-foreground">
              {(day.problems || []).filter((p) => p.is_solved).length} / {(day.problems || []).length} Solved
            </span>
          </div>

          {(day.problems || []).map((prob) => (
            <div
              key={prob.id}
              className={`rounded-xl border transition-all p-4 space-y-3 ${
                prob.is_solved
                  ? "bg-emerald-500/[0.03] border-emerald-500/30 dark:border-emerald-500/20"
                  : "bg-card border-border/80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start space-x-3">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProblem(prob)}
                      className="mt-0.5 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="Toggle problem solved"
                    >
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground/40 hover:text-muted-foreground" />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {prob.is_solved ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground/40" />
                      )}
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-semibold text-foreground">
                      Problem {prob.problem_number}: {prob.title}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  {!isReadOnly && onOpenEvidenceModal && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenEvidenceModal(prob)}
                      title="Add to Evidence"
                      className="text-xs text-muted-foreground hover:text-indigo-600 h-8 px-2"
                    >
                      <BookmarkPlus className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Add Evidence</span>
                    </Button>
                  )}
                </div>
              </div>

              {/* Scenario */}
              <div className="text-xs space-y-1.5 pl-8">
                <div className="text-muted-foreground">
                  <strong className="text-foreground font-medium">Scenario:</strong> {prob.scenario}
                </div>
                <div className="text-muted-foreground bg-muted/30 p-2 rounded-lg border border-border/50">
                  <strong className="text-foreground font-medium">Complete when:</strong> {prob.complete_when}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Day Notes & Reflection */}
        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center">
              <FileText className="h-3.5 w-3.5 mr-1.5 text-indigo-500" />
              Day Notes & Reflections
            </label>
            {!isReadOnly && isSavingNotes && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400 animate-pulse">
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
