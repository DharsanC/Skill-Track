"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { WeeklyProject } from "@/lib/types";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatTime } from "@/lib/utils";
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Github,
  Globe,
  ExternalLink,
  Save,
  Undo2,
  FileText,
  FolderGit2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function SubmitPage() {
  const { weeks, submission, updateSubmission, updateProject, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [skillsNote, setSkillsNote] = useState(submission?.chosen_skills_note || "");
  const [planNote, setPlanNote] = useState(submission?.plan_note || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (submission) {
      setSkillsNote(submission.chosen_skills_note || "");
      setPlanNote(submission.plan_note || "");
    }
  }, [submission]);

  const allProjects: WeeklyProject[] = weeks.flatMap((w) => w.projects || []);
  const completedProjectsCount = allProjects.filter((p) => p.is_completed).length;
  const projectsWithRepos = allProjects.filter((p) => p.github_url && p.github_url.trim().length > 0).length;

  const handleSaveNotes = async () => {
    if (isReadOnly) return;
    setIsSaving(true);
    const ok = await updateSubmission({
      chosen_skills_note: skillsNote,
      plan_note: planNote,
    });
    setIsSaving(false);
    if (ok) {
      success("Submission notes saved");
    } else {
      error("Failed to save notes");
    }
  };

  const handleToggleSubmissionStatus = async () => {
    if (isReadOnly) return;
    const newStatus = submission?.status === "submitted" ? "draft" : "submitted";
    const ok = await updateSubmission({
      status: newStatus,
      submitted_at: newStatus === "submitted" ? new Date().toISOString() : null,
      chosen_skills_note: skillsNote,
      plan_note: planNote,
    });
    if (ok) {
      success(
        newStatus === "submitted"
          ? "Plan officially submitted to mentor!"
          : "Status reverted to draft"
      );
    } else {
      error("Failed to update submission status");
    }
  };

  const handleProjectUrlChange = async (
    proj: WeeklyProject,
    field: "github_url" | "deployed_url",
    value: string
  ) => {
    if (isReadOnly) return;
    await updateProject(proj.id, { [field]: value.trim() });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="What to Submit & Project Review" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Status Header Banner */}
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                {submission?.status === "submitted" ? "Official Submission: Submitted" : "Current Status: Draft in Progress"}
              </Badge>
              {submission?.submitted_at && (
                <span className="text-xs text-muted-foreground font-mono">
                  Submitted on {formatDate(submission.submitted_at)} at {formatTime(submission.submitted_at)}
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
              Final AI Engineer Portfolio & Deliverables
            </h2>
            <p className="text-xs text-muted-foreground">
              Provide verifiable GitHub repositories, deployed applications, and your strategic reflection for mentor review.
            </p>
          </div>

          {!isReadOnly && (
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant={submission?.status === "submitted" ? "outline" : "default"}
                onClick={handleToggleSubmissionStatus}
                size="sm"
                className={submission?.status === "submitted" ? "" : "shadow-sm bg-indigo-600 hover:bg-indigo-700 text-white"}
              >
                {submission?.status === "submitted" ? (
                  <>
                    <Undo2 className="h-4 w-4 mr-1.5" /> Revert to Draft
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1.5" /> Submit to Mentor
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Deliverables Overview Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-border/80">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  Completed Tasks
                </span>
                <div className="text-2xl font-bold text-foreground mt-0.5">
                  {completedProjectsCount} / 36
                </div>
              </div>
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  Repositories Provided
                </span>
                <div className="text-2xl font-bold text-foreground mt-0.5">
                  {projectsWithRepos} / 36
                </div>
              </div>
              <Github className="h-6 w-6 text-indigo-500" />
            </CardContent>
          </Card>

          <Card className="border-border/80">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-medium">
                  Mentor Visibility
                </span>
                <div className="text-sm font-semibold text-foreground mt-1 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Real-time Link Synced
                </div>
              </div>
              <Globe className="h-6 w-6 text-blue-500" />
            </CardContent>
          </Card>
        </div>

        {/* Reflection Notes Textareas with Character Counters */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-500" />
              Strategic Notes on Chosen Skills & 12-Week Execution Plan
            </CardTitle>
            <CardDescription>
              Summarize your technical choices, core focus areas, and time allocation across the curriculum.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-foreground">
                  Brief Note on Chosen Skills & Specialization
                </label>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {skillsNote.length} / 1000 characters
                </span>
              </div>
              <Textarea
                placeholder="Discuss which skills from the PDF roadmap you prioritized, your engineering rationale, and areas you plan to specialize in..."
                value={skillsNote}
                maxLength={1000}
                onChange={(e) => setSkillsNote(e.target.value)}
                disabled={isReadOnly}
                className="min-h-[90px] text-xs resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-foreground">
                  12-Week Roadmap Reflection & Execution Plan
                </label>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {planNote.length} / 1000 characters
                </span>
              </div>
              <Textarea
                placeholder="Reflect on your cadence, pacing, problem-solving habits, and how you approached Day 7 mini projects..."
                value={planNote}
                maxLength={1000}
                onChange={(e) => setPlanNote(e.target.value)}
                disabled={isReadOnly}
                className="min-h-[90px] text-xs resize-y"
              />
            </div>

            {!isReadOnly && (
              <div className="flex justify-end pt-1">
                <Button size="sm" onClick={handleSaveNotes} isLoading={isSaving}>
                  <Save className="h-3.5 w-3.5 mr-1.5" /> Save Reflection Notes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Per-Week Project Deliverables Table */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-primary" />
              Weekly Project Deliverables (Weeks 1 to 12)
            </CardTitle>
            <CardDescription>
              Each project requires a verified GitHub repository and optional deployment link upon completion.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-1">
            {weeks.map((week) => (
              <div key={week.id} className="border border-border/70 rounded-xl p-4 bg-card/60 space-y-3">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-semibold text-xs text-indigo-600 dark:text-indigo-400">
                      Week {week.week_number.toString().padStart(2, "0")}
                    </span>
                    <span className="text-xs font-semibold text-foreground">
                      {week.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {(week.projects || []).filter((p) => p.is_completed).length} / 3 Complete
                  </span>
                </div>

                <div className="space-y-3">
                  {(week.projects || []).map((proj) => (
                    <div
                      key={proj.id}
                      className={`p-3 rounded-lg border text-xs space-y-2 ${
                        proj.is_completed
                          ? "bg-emerald-500/[0.02] border-emerald-500/20"
                          : "bg-muted/20 border-border/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-semibold text-foreground block">
                            {proj.title}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {proj.description}
                          </span>
                        </div>
                        <Badge variant={proj.is_completed ? "success" : "outline"} className="shrink-0 text-[10px]">
                          {proj.is_completed ? "Completed" : "Optional until done"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <div>
                          <label className="text-[10px] text-muted-foreground flex items-center mb-0.5">
                            <Github className="h-3 w-3 mr-1" /> GitHub Repo URL
                          </label>
                          {isReadOnly ? (
                            proj.github_url ? (
                              <a
                                href={proj.github_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-primary hover:underline inline-flex items-center truncate"
                              >
                                {proj.github_url} <ExternalLink className="h-3 w-3 ml-1 shrink-0" />
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">None submitted</span>
                            )
                          ) : (
                            <Input
                              type="url"
                              placeholder="https://github.com/..."
                              defaultValue={proj.github_url}
                              onBlur={(e) => handleProjectUrlChange(proj, "github_url", e.target.value)}
                              className="text-xs h-7"
                            />
                          )}
                        </div>

                        <div>
                          <label className="text-[10px] text-muted-foreground flex items-center mb-0.5">
                            <Globe className="h-3 w-3 mr-1" /> Deployed Link / Demo
                          </label>
                          {isReadOnly ? (
                            proj.deployed_url ? (
                              <a
                                href={proj.deployed_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-primary hover:underline inline-flex items-center truncate"
                              >
                                {proj.deployed_url} <ExternalLink className="h-3 w-3 ml-1 shrink-0" />
                              </a>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">None submitted</span>
                            )
                          ) : (
                            <Input
                              type="url"
                              placeholder="https://app.vercel.app or colab"
                              defaultValue={proj.deployed_url}
                              onBlur={(e) => handleProjectUrlChange(proj, "deployed_url", e.target.value)}
                              className="text-xs h-7"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
