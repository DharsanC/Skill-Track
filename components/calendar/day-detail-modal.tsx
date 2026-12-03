"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlanDay, Problem } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  CheckCircle2,
  Circle,
  Calendar,
  Sparkles,
  Edit2,
  Trash2,
  Plus,
  RotateCcw,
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
  const {
    toggleProblemSolved,
    toggleDayCompleted,
    updateDayConcepts,
    addProblem,
    updateProblem,
    deleteProblem,
    resetDayToDefault,
  } = useSkillTrack();
  const { success, error } = useToast();

  // Concept CRUD state
  const [isEditingConcept, setIsEditingConcept] = useState(false);
  const [conceptDraft, setConceptDraft] = useState("");
  const [conceptError, setConceptError] = useState("");
  const [confirmDeleteConcept, setConfirmDeleteConcept] = useState(false);

  // Problem CRUD state
  const [editingProblemId, setEditingProblemId] = useState<string | null>(null);
  const [probTitleDraft, setProbTitleDraft] = useState("");
  const [probScenarioDraft, setProbScenarioDraft] = useState("");
  const [probCompleteDraft, setProbCompleteDraft] = useState("");
  const [probEditError, setProbEditError] = useState("");
  const [confirmDeleteProblemId, setConfirmDeleteProblemId] = useState<string | null>(null);

  // Add problem state
  const [isAddingProblem, setIsAddingProblem] = useState(false);
  const [newProbTitle, setNewProbTitle] = useState("");
  const [newProbScenario, setNewProbScenario] = useState("");
  const [newProbComplete, setNewProbComplete] = useState("");
  const [newProbError, setNewProbError] = useState("");

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setIsEditingConcept(false);
    setConceptError("");
    setConfirmDeleteConcept(false);
    setEditingProblemId(null);
    setProbEditError("");
    setConfirmDeleteProblemId(null);
    setIsAddingProblem(false);
    setNewProbTitle("");
    setNewProbScenario("");
    setNewProbComplete("");
    setNewProbError("");
    setConfirmReset(false);
  }, [day?.id, isOpen]);

  if (!day) return null;

  const problems = day.problems || [];
  const solvedCount = problems.filter((p) => p.is_solved).length;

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

  // Concept handlers
  const startEditConcept = () => {
    setConceptDraft(day.concepts || "");
    setConceptError("");
    setConfirmDeleteConcept(false);
    setIsEditingConcept(true);
  };

  const handleSaveConcept = async () => {
    const trimmed = conceptDraft.trim();
    if (!trimmed) {
      setConceptError("Concept text cannot be empty.");
      return;
    }
    const ok = await updateDayConcepts(day.id, trimmed);
    if (ok) {
      setIsEditingConcept(false);
      setConceptError("");
      success("Concept saved");
    } else {
      error("Failed to save concept");
    }
  };

  const handleDeleteConcept = async () => {
    const ok = await updateDayConcepts(day.id, "");
    if (ok) {
      setConfirmDeleteConcept(false);
      success("Concept deleted");
    } else {
      error("Failed to delete concept");
    }
  };

  // Problem handlers
  const startEditProblem = (prob: Problem) => {
    setEditingProblemId(prob.id);
    setProbTitleDraft(prob.title);
    setProbScenarioDraft(prob.scenario);
    setProbCompleteDraft(prob.complete_when);
    setProbEditError("");
    setConfirmDeleteProblemId(null);
  };

  const handleSaveProblemEdit = async (problemId: string) => {
    const title = probTitleDraft.trim();
    if (!title) {
      setProbEditError("Problem title is required.");
      return;
    }
    const ok = await updateProblem(problemId, {
      title,
      scenario: probScenarioDraft.trim(),
      complete_when: probCompleteDraft.trim(),
    });
    if (ok) {
      setEditingProblemId(null);
      setProbEditError("");
      success("Problem updated", title);
    } else {
      error("Failed to update problem");
    }
  };

  const handleDeleteProblem = async (prob: Problem) => {
    const ok = await deleteProblem(prob.id);
    if (ok) {
      setConfirmDeleteProblemId(null);
      success("Problem deleted", prob.title);
    } else {
      error("Failed to delete problem");
    }
  };

  const handleAddProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newProbTitle.trim();
    if (!title) {
      setNewProbError("Problem title is required.");
      return;
    }
    const ok = await addProblem(day.id, weekNumber, day.day_number, {
      title,
      scenario: newProbScenario.trim(),
      complete_when: newProbComplete.trim(),
    });
    if (ok) {
      setIsAddingProblem(false);
      setNewProbTitle("");
      setNewProbScenario("");
      setNewProbComplete("");
      setNewProbError("");
      success("Problem added", title);
    } else {
      error("Failed to add problem");
    }
  };

  const handleResetDay = async () => {
    const ok = await resetDayToDefault(weekNumber, day.day_number);
    if (ok) {
      setConfirmReset(false);
      success("Day reset to default curriculum");
    } else {
      error("Failed to reset day");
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
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant={day.is_completed ? "default" : "outline"}
                size="sm"
                onClick={handleToggleDay}
                className="min-h-[44px]"
              >
                <CheckCircle2 className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                {day.is_completed ? "Completed" : "Mark Complete"}
              </Button>
            </div>
          )}
        </div>

        {/* Learning Focus & Concepts Section */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[var(--accent-primary)] uppercase tracking-wider flex items-center">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
              Learning Focus &amp; Concepts
            </span>

            {!isReadOnly && !isEditingConcept && day.concepts && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={startEditConcept}
                  aria-label="Edit concept"
                  title="Edit concept"
                  className="h-9 w-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteConcept(true)}
                  aria-label="Delete concept"
                  title="Delete concept"
                  className="h-9 w-9 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--status-danger-soft)] hover:text-[var(--status-danger)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            )}
          </div>

          {confirmDeleteConcept && (
            <div className="rounded-md border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[var(--status-danger)]">
                Delete this concept?
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmDeleteConcept(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={handleDeleteConcept}
                >
                  Delete
                </Button>
              </div>
            </div>
          )}

          {isEditingConcept ? (
            <div className="space-y-2.5">
              <Textarea
                value={conceptDraft}
                onChange={(e) => {
                  setConceptDraft(e.target.value);
                  if (conceptError) setConceptError("");
                }}
                placeholder="Enter learning focus and key concepts..."
                className="min-h-[84px]"
              />
              {conceptError && (
                <p className="text-[12px] font-medium text-[var(--status-danger)]">
                  {conceptError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsEditingConcept(false);
                    setConceptError("");
                  }}
                >
                  Cancel
                </Button>
                <Button type="button" size="sm" onClick={handleSaveConcept}>
                  Save
                </Button>
              </div>
            </div>
          ) : day.concepts ? (
            <p className="text-[14px] leading-[1.6] font-medium text-[var(--text-primary)] max-w-[65ch]">
              {day.concepts}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 py-1">
              <p className="text-[13px] text-[var(--text-secondary)]">
                No concept added for this day yet.
              </p>
              {!isReadOnly && (
                <Button type="button" size="sm" variant="outline" onClick={startEditConcept}>
                  <Plus className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
                  Add concept
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Problems Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Daily Problems ({problems.length})
            </h3>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-primary)]">
              {solvedCount} / {problems.length} Solved
            </span>
          </div>

          {problems.length === 0 && !isAddingProblem ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center space-y-2">
              <p className="text-[13px] text-[var(--text-secondary)]">
                No problems for this day yet.
              </p>
              {!isReadOnly && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsAddingProblem(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
                  Add problem
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {problems.map((prob, idx) => {
                const isEditingThis = editingProblemId === prob.id;
                const isConfirmingDelete = confirmDeleteProblemId === prob.id;

                return (
                  <div
                    key={prob.id}
                    className={`rounded-lg p-4 space-y-3 border transition-colors duration-150 ${
                      prob.is_solved
                        ? "border-[var(--status-success-border)] bg-[var(--status-success-soft)]/40"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {!isReadOnly ? (
                          <button
                            onClick={() => handleToggleProblem(prob)}
                            className="min-h-[44px] min-w-[44px] -ml-2 -mt-2 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] shrink-0"
                            aria-label="Toggle problem solved"
                          >
                            {prob.is_solved ? (
                              <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                            ) : (
                              <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                            )}
                          </button>
                        ) : (
                          <div className="mt-0.5 shrink-0">
                            {prob.is_solved ? (
                              <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                            ) : (
                              <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                            )}
                          </div>
                        )}

                        <h4 className="text-[15px] font-bold leading-[1.35] text-[var(--text-primary)] pt-0.5">
                          Problem {idx + 1}: {prob.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant={prob.is_solved ? "success" : "secondary"}>
                          {prob.is_solved ? "Solved" : "Pending"}
                        </Badge>
                        {!isReadOnly && !isEditingThis && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditProblem(prob)}
                              aria-label={`Edit ${prob.title}`}
                              title="Edit problem"
                              className="h-8 w-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                            >
                              <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProblemId(prob.id)}
                              aria-label={`Delete ${prob.title}`}
                              title="Delete problem"
                              className="h-8 w-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--status-danger-soft)] hover:text-[var(--status-danger)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {isConfirmingDelete && (
                      <div className="rounded-md border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] p-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[13px] font-medium text-[var(--status-danger)]">
                          Delete this problem?
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirmDeleteProblemId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteProblem(prob)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    )}

                    {isEditingThis ? (
                      <div className="space-y-3 pt-1">
                        <div>
                          <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                            Title <span className="text-[var(--status-danger)]">*</span>
                          </label>
                          <Input
                            value={probTitleDraft}
                            onChange={(e) => {
                              setProbTitleDraft(e.target.value);
                              if (probEditError) setProbEditError("");
                            }}
                            placeholder="Problem title"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                            Scenario
                          </label>
                          <Textarea
                            value={probScenarioDraft}
                            onChange={(e) => setProbScenarioDraft(e.target.value)}
                            placeholder="Describe the problem scenario..."
                            className="min-h-[80px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                            Complete when
                          </label>
                          <Textarea
                            value={probCompleteDraft}
                            onChange={(e) => setProbCompleteDraft(e.target.value)}
                            placeholder="Acceptance criteria..."
                            className="min-h-[68px]"
                          />
                        </div>
                        {probEditError && (
                          <p className="text-[12px] font-medium text-[var(--status-danger)]">
                            {probEditError}
                          </p>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingProblemId(null);
                              setProbEditError("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleSaveProblemEdit(prob.id)}
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[13px] leading-[1.6] space-y-2.5 pl-0 sm:pl-9">
                        {prob.scenario && (
                          <p className="text-[var(--text-secondary)] max-w-[65ch]">
                            <strong className="font-semibold text-[var(--text-primary)]">Scenario:</strong>{" "}
                            {prob.scenario}
                          </p>
                        )}
                        {prob.complete_when && (
                          <div className="p-3 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] max-w-[65ch]">
                            <strong className="font-semibold text-[var(--text-primary)]">Complete when:</strong>{" "}
                            {prob.complete_when}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Problem Inline Form / Button */}
          {!isReadOnly && isAddingProblem && (
            <form
              onSubmit={handleAddProblem}
              className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-subtle)] p-4 space-y-3"
            >
              <h4 className="text-[13px] font-bold text-[var(--text-primary)]">
                New Problem
              </h4>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                  Title <span className="text-[var(--status-danger)]">*</span>
                </label>
                <Input
                  value={newProbTitle}
                  onChange={(e) => {
                    setNewProbTitle(e.target.value);
                    if (newProbError) setNewProbError("");
                  }}
                  placeholder="e.g. Delivery Charge Calculator"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                  Scenario
                </label>
                <Textarea
                  value={newProbScenario}
                  onChange={(e) => setNewProbScenario(e.target.value)}
                  placeholder="Describe the problem scenario..."
                  className="min-h-[80px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                  Complete when
                </label>
                <Textarea
                  value={newProbComplete}
                  onChange={(e) => setNewProbComplete(e.target.value)}
                  placeholder="Acceptance criteria..."
                  className="min-h-[68px]"
                />
              </div>
              {newProbError && (
                <p className="text-[12px] font-medium text-[var(--status-danger)]">
                  {newProbError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsAddingProblem(false);
                    setNewProbError("");
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Problem
                </Button>
              </div>
            </form>
          )}

          {!isReadOnly && problems.length > 0 && !isAddingProblem && (
            <div className="pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsAddingProblem(true)}
                className="min-h-[44px]"
              >
                <Plus className="h-4 w-4 mr-1.5" strokeWidth={2} />
                Add problem
              </Button>
            </div>
          )}
        </div>

        {/* Footer: Reset to default */}
        {!isReadOnly && (
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2 w-full justify-between">
                <span className="text-[12px] text-[var(--text-secondary)]">
                  Restore default concept and problems for Day {day.day_number}?
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={handleResetDay}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                Reset to default
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
