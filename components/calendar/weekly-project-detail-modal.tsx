"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { WeeklyProject } from "@/lib/types";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  Github,
  Globe,
  CheckCircle2,
  Circle,
  ExternalLink,
} from "lucide-react";

interface WeeklyProjectDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: WeeklyProject[];
  weekNumber: number;
  weekTitle: string;
  isReadOnly?: boolean;
}

export function WeeklyProjectDetailModal({
  isOpen,
  onClose,
  projects,
  weekNumber,
  weekTitle,
  isReadOnly = false,
}: WeeklyProjectDetailModalProps) {
  const { updateProject } = useSkillTrack();
  const { success, error } = useToast();

  const [savingId, setSavingId] = useState<string | null>(null);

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

  const handleFieldChange = async (
    proj: WeeklyProject,
    field: "github_url" | "deployed_url" | "notes",
    val: string
  ) => {
    if (isReadOnly) return;
    setSavingId(proj.id);
    await updateProject(proj.id, { [field]: val });
    setSavingId(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <div className="space-y-6">
        <div className="border-b-2 border-[var(--black)] pb-4 pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo" className="font-mono">
              Week {weekNumber} Synthesis
            </Badge>
            <span className="text-[13px] font-medium text-[var(--black)]">
              Day 7 Hands-on Tasks
            </span>
          </div>
          <h2 className="text-[22px] font-bold leading-[1.3] tracking-tight text-[var(--black)] mt-2">
            {weekTitle} — Mini Tasks &amp; Projects
          </h2>
          <p className="text-[14px] leading-[1.6] text-[var(--black)] mt-2 max-w-[65ch]">
            Complete the three mini tasks listed for this week. Keep each task within this week&apos;s concepts.
          </p>
        </div>

        <div className="space-y-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className={`rounded-lg p-6 space-y-4 transition-colors duration-150 ${
                proj.is_completed
                  ? "border-2 border-[var(--black)] bg-[var(--white)]"
                  : "border border-[var(--black)] bg-[var(--white)]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProject(proj)}
                      className="min-h-[44px] min-w-[44px] -ml-2 -mt-2 flex items-center justify-center rounded-lg text-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)]"
                      aria-label="Toggle task completion"
                    >
                      {proj.is_completed ? (
                        <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5" strokeWidth={1.75} />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {proj.is_completed ? (
                        <CheckCircle2 className="h-5 w-5 text-[var(--black)]" strokeWidth={2} />
                      ) : (
                        <Circle className="h-5 w-5 text-[var(--black)]" strokeWidth={1.75} />
                      )}
                    </div>
                  )}

                  <div>
                    <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                      {proj.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-[var(--black)] mt-2 max-w-[65ch]">
                      <strong className="font-bold">What to build:</strong> {proj.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {savingId === proj.id && (
                    <span className="text-[12px] font-semibold">Saving...</span>
                  )}
                  <Badge variant={proj.is_completed ? "success" : "outline"}>
                    {proj.is_completed ? "Completed" : "In Progress"}
                  </Badge>
                </div>
              </div>

              {/* GitHub & Deployed URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-[13px] font-semibold text-[var(--black)] flex items-center mb-2">
                    <Github className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                    GitHub Repo URL
                  </label>
                  {isReadOnly ? (
                    proj.github_url ? (
                      <a
                        href={proj.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[14px] font-medium text-[var(--black)] underline inline-flex items-center break-all"
                      >
                        {proj.github_url} <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                      </a>
                    ) : (
                      <span className="text-[14px] text-[var(--black)]">None provided</span>
                    )
                  ) : (
                    <Input
                      type="url"
                      placeholder="https://github.com/..."
                      defaultValue={proj.github_url}
                      onBlur={(e) => handleFieldChange(proj, "github_url", e.target.value)}
                    />
                  )}
                </div>

                <div>
                  <label className="text-[13px] font-semibold text-[var(--black)] flex items-center mb-2">
                    <Globe className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
                    Deployed Demo / Notebook Link
                  </label>
                  {isReadOnly ? (
                    proj.deployed_url ? (
                      <a
                        href={proj.deployed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[14px] font-medium text-[var(--black)] underline inline-flex items-center break-all"
                      >
                        {proj.deployed_url} <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                      </a>
                    ) : (
                      <span className="text-[14px] text-[var(--black)]">None provided</span>
                    )
                  ) : (
                    <Input
                      type="url"
                      placeholder="https://colab.research... or live url"
                      defaultValue={proj.deployed_url}
                      onBlur={(e) => handleFieldChange(proj, "deployed_url", e.target.value)}
                    />
                  )}
                </div>
              </div>

              {/* Project Notes */}
              <div>
                <label className="block text-[13px] font-semibold text-[var(--black)] mb-2">
                  Task Execution Notes
                </label>
                {isReadOnly ? (
                  proj.notes ? (
                    <p className="text-[14px] leading-[1.6] text-[var(--black)] p-4 rounded-lg border border-[var(--black)]">
                      {proj.notes}
                    </p>
                  ) : (
                    <span className="text-[14px] text-[var(--black)] block">No notes entered.</span>
                  )
                ) : (
                  <Textarea
                    placeholder="Key implementation details, architecture or testing notes..."
                    defaultValue={proj.notes}
                    onBlur={(e) => handleFieldChange(proj, "notes", e.target.value)}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
