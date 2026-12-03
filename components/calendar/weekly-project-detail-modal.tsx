"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlanDay, WeeklyProject } from "@/lib/types";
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

interface WeeklyProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: WeeklyProject[];
  weekId: string;
  weekNumber: number;
  weekTitle: string;
  day7: PlanDay | null;
  calculatedDate?: string;
  isReadOnly?: boolean;
}

export function WeeklyProjectDetailModal({
  isOpen,
  onClose,
  projects,
  weekId,
  weekNumber,
  weekTitle,
  day7,
  calculatedDate = "",
  isReadOnly = false,
}: WeeklyProjectDetailModalProps) {
  const {
    toggleDayCompleted,
    updateDayConcepts,
    addProject,
    updateProject,
    deleteProject,
    resetDayToDefault,
  } = useSkillTrack();
  const { success, error } = useToast();

  // Concept CRUD state (Day 7)
  const [isEditingConcept, setIsEditingConcept] = useState(false);
  const [conceptDraft, setConceptDraft] = useState("");
  const [conceptError, setConceptError] = useState("");
  const [confirmDeleteConcept, setConfirmDeleteConcept] = useState(false);

  // Project/Task CRUD state
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projTitleDraft, setProjTitleDraft] = useState("");
  const [projDescDraft, setProjDescDraft] = useState("");
  const [projEditError, setProjEditError] = useState("");
  const [confirmDeleteProjId, setConfirmDeleteProjId] = useState<string | null>(null);

  // Add task state
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskError, setNewTaskError] = useState("");

  // Reset confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setIsEditingConcept(false);
    setConceptError("");
    setConfirmDeleteConcept(false);
    setEditingProjId(null);
    setProjEditError("");
    setConfirmDeleteProjId(null);
    setIsAddingTask(false);
    setNewTaskTitle("");
    setNewTaskDesc("");
    setNewTaskError("");
    setConfirmReset(false);
  }, [weekNumber, isOpen]);

  const completedCount = projects.filter((p) => p.is_completed).length;

  const handleToggleDay7 = async () => {
    if (isReadOnly || !day7) return;
    const nextState = !day7.is_completed;
    const ok = await toggleDayCompleted(day7.id, nextState);
    if (ok) {
      success(
        nextState ? "Day 7 completed!" : "Day 7 marked incomplete",
        `Week ${weekNumber} Day 7`
      );
    }
  };

  const handleToggleProject = async (proj: WeeklyProject) => {
    if (isReadOnly) return;
    const nextState = !proj.is_completed;
    const ok = await updateProject(proj.id, {
      is_completed: nextState,
      completed_at: nextState ? new Date().toISOString() : null,
    });
    if (ok) {
      success(
        nextState ? "Mini project completed!" : "Marked incomplete",
        proj.title
      );
    } else {
      error("Failed to update project status");
    }
  };

  // Concept handlers
  const startEditConcept = () => {
    setConceptDraft(day7?.concepts || "");
    setConceptError("");
    setConfirmDeleteConcept(false);
    setIsEditingConcept(true);
  };

  const handleSaveConcept = async () => {
    if (!day7) return;
    const trimmed = conceptDraft.trim();
    if (!trimmed) {
      setConceptError("Concept text cannot be empty.");
      return;
    }
    const ok = await updateDayConcepts(day7.id, trimmed);
    if (ok) {
      setIsEditingConcept(false);
      setConceptError("");
      success("Concept saved");
    } else {
      error("Failed to save concept");
    }
  };

  const handleDeleteConcept = async () => {
    if (!day7) return;
    const ok = await updateDayConcepts(day7.id, "");
    if (ok) {
      setConfirmDeleteConcept(false);
      success("Concept deleted");
    } else {
      error("Failed to delete concept");
    }
  };

  // Task/Project handlers
  const startEditProj = (proj: WeeklyProject) => {
    setEditingProjId(proj.id);
    setProjTitleDraft(proj.title);
    setProjDescDraft(proj.description);
    setProjEditError("");
    setConfirmDeleteProjId(null);
  };

  const handleSaveProjEdit = async (projId: string) => {
    const title = projTitleDraft.trim();
    if (!title) {
      setProjEditError("Task title is required.");
      return;
    }
    const ok = await updateProject(projId, {
      title,
      description: projDescDraft.trim(),
    });
    if (ok) {
      setEditingProjId(null);
      setProjEditError("");
      success("Task updated", title);
    } else {
      error("Failed to update task");
    }
  };

  const handleDeleteProj = async (proj: WeeklyProject) => {
    const ok = await deleteProject(proj.id);
    if (ok) {
      setConfirmDeleteProjId(null);
      success("Task deleted", proj.title);
    } else {
      error("Failed to delete task");
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) {
      setNewTaskError("Task title is required.");
      return;
    }
    const ok = await addProject(weekId, weekNumber, {
      title,
      description: newTaskDesc.trim(),
    });
    if (ok) {
      setIsAddingTask(false);
      setNewTaskTitle("");
      setNewTaskDesc("");
      setNewTaskError("");
      success("Task added", title);
    } else {
      error("Failed to add task");
    }
  };

  const handleResetDay7 = async () => {
    const ok = await resetDayToDefault(weekNumber, 7);
    if (ok) {
      setConfirmReset(false);
      success("Day 7 reset to default curriculum");
    } else {
      error("Failed to reset Day 7");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <div className="space-y-5">
        {/* Header */}
        <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo" className="font-mono tabular-nums">
                Week {weekNumber} · Day 7 Synthesis
              </Badge>
              {calculatedDate && (
                <div className="flex items-center text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                  <Calendar className="h-3.5 w-3.5 mr-1.5" strokeWidth={1.75} />
                  {formatDate(calculatedDate)}
                </div>
              )}
            </div>
            <h2 className="text-[20px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] mt-2">
              {weekTitle} — Mini Tasks &amp; Projects
            </h2>
          </div>

          {!isReadOnly && day7 && (
            <Button
              variant={day7.is_completed ? "default" : "outline"}
              size="sm"
              onClick={handleToggleDay7}
              className="min-h-[44px] shrink-0"
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
              {day7.is_completed ? "Completed" : "Mark Complete"}
            </Button>
          )}
        </div>

        {/* Learning Focus & Concepts (Day 7) */}
        {day7 && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[var(--accent-primary)] uppercase tracking-wider flex items-center">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
                Learning Focus &amp; Concepts
              </span>

              {!isReadOnly && !isEditingConcept && day7.concepts && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={startEditConcept}
                    aria-label="Edit concept"
                    title="Edit concept"
                    className="h-9 w-9 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteConcept(true)}
                    aria-label="Delete concept"
                    title="Delete concept"
                    className="h-9 w-9 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--status-danger-soft)] hover:text-[var(--status-danger)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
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
                  placeholder="Enter synthesis focus and key concepts..."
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
            ) : day7.concepts ? (
              <p className="text-[14px] leading-[1.6] font-medium text-[var(--text-primary)] max-w-[65ch]">
                {day7.concepts}
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 py-1">
                <p className="text-[13px] text-[var(--text-secondary)]">
                  No concept added for Day 7 yet.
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
        )}

        {/* Tasks / Projects List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Weekly Tasks / Projects ({projects.length})
            </h3>
            <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-primary)]">
              {completedCount} / {projects.length} Completed
            </span>
          </div>

          {projects.length === 0 && !isAddingTask ? (
            <div className="rounded-lg border border-dashed border-[var(--border-strong)] p-6 text-center space-y-2">
              <p className="text-[13px] text-[var(--text-secondary)]">
                No tasks or projects for Day 7 yet.
              </p>
              {!isReadOnly && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsAddingTask(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" strokeWidth={2} />
                  Add task
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {projects.map((proj, idx) => {
                const isEditingThis = editingProjId === proj.id;
                const isConfirmingDelete = confirmDeleteProjId === proj.id;

                return (
                  <div
                    key={proj.id}
                    className={`rounded-lg p-4 space-y-3 border transition-colors duration-150 ${
                      proj.is_completed
                        ? "border-[var(--status-success-border)] bg-[var(--status-success-soft)]/35"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {!isReadOnly ? (
                          <button
                            onClick={() => handleToggleProject(proj)}
                            className="min-h-[44px] min-w-[44px] -ml-2 -mt-2 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] shrink-0"
                            aria-label="Toggle task completion"
                          >
                            {proj.is_completed ? (
                              <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                            ) : (
                              <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                            )}
                          </button>
                        ) : (
                          <div className="mt-0.5 shrink-0">
                            {proj.is_completed ? (
                              <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" strokeWidth={2} />
                            ) : (
                              <Circle className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.75} />
                            )}
                          </div>
                        )}

                        <h4 className="text-[15px] font-bold leading-[1.35] text-[var(--text-primary)] pt-0.5">
                          Task {idx + 1}: {proj.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge variant={proj.is_completed ? "success" : "secondary"}>
                          {proj.is_completed ? "Completed" : "In Progress"}
                        </Badge>
                        {!isReadOnly && !isEditingThis && (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditProj(proj)}
                              aria-label={`Edit ${proj.title}`}
                              title="Edit task"
                              className="h-8 w-8 flex items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                            >
                              <Edit2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjId(proj.id)}
                              aria-label={`Delete ${proj.title}`}
                              title="Delete task"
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
                          Delete this task?
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirmDeleteProjId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteProj(proj)}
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
                            value={projTitleDraft}
                            onChange={(e) => {
                              setProjTitleDraft(e.target.value);
                              if (projEditError) setProjEditError("");
                            }}
                            placeholder="Task title"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                            What to build
                          </label>
                          <Textarea
                            value={projDescDraft}
                            onChange={(e) => setProjDescDraft(e.target.value)}
                            placeholder="Describe what to build..."
                            className="min-h-[80px]"
                          />
                        </div>
                        {projEditError && (
                          <p className="text-[12px] font-medium text-[var(--status-danger)]">
                            {projEditError}
                          </p>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingProjId(null);
                              setProjEditError("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleSaveProjEdit(proj.id)}
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      proj.description && (
                        <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)] pl-0 sm:pl-9 max-w-[65ch]">
                          <strong className="font-semibold text-[var(--text-primary)]">What to build:</strong>{" "}
                          {proj.description}
                        </p>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Task Inline Form / Button */}
          {!isReadOnly && isAddingTask && (
            <form
              onSubmit={handleAddTask}
              className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-subtle)] p-4 space-y-3"
            >
              <h4 className="text-[13px] font-bold text-[var(--text-primary)]">
                New Task / Project
              </h4>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                  Title <span className="text-[var(--status-danger)]">*</span>
                </label>
                <Input
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    if (newTaskError) setNewTaskError("");
                  }}
                  placeholder="e.g. CLI Budget Tracker"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[var(--text-primary)] mb-1">
                  What to build
                </label>
                <Textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Describe what to build..."
                  className="min-h-[80px]"
                />
              </div>
              {newTaskError && (
                <p className="text-[12px] font-medium text-[var(--status-danger)]">
                  {newTaskError}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsAddingTask(false);
                    setNewTaskError("");
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Task
                </Button>
              </div>
            </form>
          )}

          {!isReadOnly && projects.length > 0 && !isAddingTask && (
            <div className="pt-1">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsAddingTask(true)}
                className="min-h-[44px]"
              >
                <Plus className="h-4 w-4 mr-1.5" strokeWidth={2} />
                Add task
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
                  Restore default concept and tasks for Week {weekNumber} Day 7?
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
                    onClick={handleResetDay7}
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
