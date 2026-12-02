"use client";

import React, { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { WeeklyProject } from "@/lib/types";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  FolderGit2,
  Github,
  Globe,
  CheckCircle2,
  Circle,
  Sparkles,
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
        <div className="border-b border-border pb-4">
          <div className="flex items-center space-x-2">
            <Badge variant="indigo" className="font-mono">
              Week {weekNumber} Synthesis
            </Badge>
            <span className="text-xs text-muted-foreground">Day 7 Hands-on Tasks</span>
          </div>
          <h2 className="text-lg font-bold tracking-tight text-foreground mt-1">
            {weekTitle} — Mini Tasks & Projects
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Complete the three mini tasks/projects listed for this week. Keep each task strictly within this week&apos;s concepts.
          </p>
        </div>

        <div className="space-y-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className={`rounded-xl border p-5 space-y-3 transition-all duration-200 ${
                proj.is_completed
                  ? "bg-surface-alt/40 border-border-strong"
                  : "bg-card border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start space-x-3">
                  {!isReadOnly ? (
                    <button
                      onClick={() => handleToggleProject(proj)}
                      className="mt-0.5 text-muted-foreground hover:text-foreground transition-colors duration-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label="Toggle task completion"
                    >
                      {proj.is_completed ? (
                        <CheckCircle2 className="h-5 w-5 text-foreground" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5">
                      {proj.is_completed ? (
                        <CheckCircle2 className="h-5 w-5 text-foreground" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      <strong className="text-foreground font-medium">What to build:</strong>{" "}
                      {proj.description}
                    </p>
                  </div>
                </div>

                <Badge variant={proj.is_completed ? "success" : "outline"} className="shrink-0 text-xs">
                  {proj.is_completed ? "Completed" : "In Progress"}
                </Badge>
              </div>

              {/* GitHub & Deployed URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground flex items-center">
                    <Github className="h-3 w-3 mr-1 text-muted-foreground" />
                    GitHub Repo URL
                  </label>
                  {isReadOnly ? (
                    proj.github_url ? (
                      <a
                        href={proj.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary hover:underline flex items-center truncate"
                      >
                        {proj.github_url} <ExternalLink className="h-3 w-3 ml-1 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">None provided</span>
                    )
                  ) : (
                    <Input
                      type="url"
                      placeholder="https://github.com/..."
                      defaultValue={proj.github_url}
                      onBlur={(e) => handleFieldChange(proj, "github_url", e.target.value)}
                      className="text-xs h-8"
                    />
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-muted-foreground flex items-center">
                    <Globe className="h-3 w-3 mr-1 text-muted-foreground" />
                    Deployed Demo / Notebook Link
                  </label>
                  {isReadOnly ? (
                    proj.deployed_url ? (
                      <a
                        href={proj.deployed_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary hover:underline flex items-center truncate"
                      >
                        {proj.deployed_url} <ExternalLink className="h-3 w-3 ml-1 shrink-0" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">None provided</span>
                    )
                  ) : (
                    <Input
                      type="url"
                      placeholder="https://colab.research... or live url"
                      defaultValue={proj.deployed_url}
                      onBlur={(e) => handleFieldChange(proj, "deployed_url", e.target.value)}
                      className="text-xs h-8"
                    />
                  )}
                </div>
              </div>

              {/* Project Notes */}
              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Task Execution Notes
                </label>
                {isReadOnly ? (
                  proj.notes ? (
                    <p className="text-xs text-foreground bg-muted/30 p-2 rounded-lg border border-border/50">
                      {proj.notes}
                    </p>
                  ) : (
                    <span className="text-xs text-muted-foreground block">No notes entered.</span>
                  )
                ) : (
                  <Textarea
                    placeholder="Key implementation details, architecture or testing notes..."
                    defaultValue={proj.notes}
                    onBlur={(e) => handleFieldChange(proj, "notes", e.target.value)}
                    className="text-xs min-h-[60px]"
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
