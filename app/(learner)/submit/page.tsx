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
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="What to Submit & Project Review" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto space-y-8 sm:space-y-12">
        {/* Status Header Banner */}
        <div className="rounded-lg border-2 border-[var(--black)] bg-[var(--white)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[65ch]">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                {submission?.status === "submitted"
                  ? "Official Submission: Submitted"
                  : submission
                  ? "Current Status: Draft in Progress"
                  : "Not Initialized"}
              </Badge>
              {submission?.submitted_at && (
                <span className="text-[13px] font-mono text-[var(--black)]">
                  Submitted on {formatDate(submission.submitted_at)} at {formatTime(submission.submitted_at)}
                </span>
              )}
            </div>
            <h2 className="text-[22px] font-bold leading-[1.3] tracking-tight text-[var(--black)]">
              Final AI Engineer Portfolio &amp; Deliverables
            </h2>
            <p className="text-[16px] leading-[1.6] text-[var(--black)]">
              Provide verifiable GitHub repositories, deployed applications, and your strategic reflection for mentor review.
            </p>
          </div>

          {!isReadOnly && (
            <div className="shrink-0">
              <Button
                variant={submission?.status === "submitted" ? "outline" : "default"}
                onClick={handleToggleSubmissionStatus}
              >
                {submission?.status === "submitted" ? (
                  <>
                    <Undo2 className="h-4 w-4 mr-2" strokeWidth={1.75} /> Revert to Draft
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" strokeWidth={1.75} /> Submit to Mentor
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Deliverables Overview Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Completed Tasks
                </span>
                <div className="text-[28px] font-bold leading-[1.2] text-[var(--black)] mt-2">
                  {completedProjectsCount} / 36
                </div>
              </div>
              <CheckCircle2 className="h-6 w-6 text-[var(--black)]" strokeWidth={1.75} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Repositories Provided
                </span>
                <div className="text-[28px] font-bold leading-[1.2] text-[var(--black)] mt-2">
                  {projectsWithRepos} / 36
                </div>
              </div>
              <Github className="h-6 w-6 text-[var(--black)]" strokeWidth={1.75} />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-[12px] uppercase tracking-wider font-bold text-[var(--black)]">
                  Mentor Visibility
                </span>
                <div className="text-[16px] font-semibold text-[var(--black)] mt-2 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--black)]" /> Link Synced
                </div>
              </div>
              <Globe className="h-6 w-6 text-[var(--black)]" strokeWidth={1.75} />
            </CardContent>
          </Card>
        </div>

        {/* Reflection Notes Textareas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4" strokeWidth={1.75} />
              Strategic Notes on Chosen Skills &amp; 12-Week Execution Plan
            </CardTitle>
            <CardDescription>
              Summarize your technical choices, core focus areas, and time allocation across the curriculum.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="skills-note"
                  className="text-[14px] font-semibold leading-[1.4] text-[var(--black)]"
                >
                  Brief Note on Chosen Skills &amp; Specialization
                </label>
                <span className="font-mono text-[12px] text-[var(--black)]">
                  {skillsNote.length} / 1000
                </span>
              </div>
              <Textarea
                id="skills-note"
                placeholder="Discuss which skills you prioritized, your engineering rationale, and areas you plan to specialize in..."
                value={skillsNote}
                maxLength={1000}
                onChange={(e) => setSkillsNote(e.target.value)}
                disabled={isReadOnly}
                className="resize-y"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="plan-note"
                  className="text-[14px] font-semibold leading-[1.4] text-[var(--black)]"
                >
                  12-Week Roadmap Reflection &amp; Execution Plan
                </label>
                <span className="font-mono text-[12px] text-[var(--black)]">
                  {planNote.length} / 1000
                </span>
              </div>
              <Textarea
                id="plan-note"
                placeholder="Reflect on your cadence, pacing, problem-solving habits, and Day 7 mini projects..."
                value={planNote}
                maxLength={1000}
                onChange={(e) => setPlanNote(e.target.value)}
                disabled={isReadOnly}
                className="resize-y"
              />
            </div>

            {!isReadOnly && (
              <div className="flex justify-end pt-2">
                <Button onClick={handleSaveNotes} isLoading={isSaving}>
                  <Save className="h-4 w-4 mr-2" strokeWidth={1.75} /> Save Reflection Notes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Per-Week Project Deliverables */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4" strokeWidth={1.75} />
              Weekly Project Deliverables (Weeks 1 to 12)
            </CardTitle>
            <CardDescription>
              Each project accepts a verified GitHub repository and optional deployment link upon completion.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {weeks.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-[var(--black)] text-center space-y-2">
                <p className="text-[16px] font-bold text-[var(--black)]">No weekly projects loaded</p>
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
                  Sign in with a seeded learner account to manage your 36 weekly project links.
                </p>
              </div>
            ) : (
              weeks.map((week) => (
                <div
                  key={week.id}
                  className="border border-[var(--black)] rounded-lg p-6 bg-[var(--white)] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--black)] pb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[14px] text-[var(--black)]">
                        Week {week.week_number.toString().padStart(2, "0")}
                      </span>
                      <span className="text-[16px] font-bold text-[var(--black)]">
                        {week.title}
                      </span>
                    </div>
                    <span className="text-[13px] font-mono font-semibold text-[var(--black)]">
                      {(week.projects || []).filter((p) => p.is_completed).length} / 3 Complete
                    </span>
                  </div>

                  <div className="space-y-4">
                    {(week.projects || []).map((proj) => (
                      <div
                        key={proj.id}
                        className={`p-4 rounded-lg space-y-4 ${
                          proj.is_completed
                            ? "border-2 border-[var(--black)] bg-[var(--white)]"
                            : "border border-[var(--black)] bg-[var(--white)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1 max-w-[65ch]">
                            <span className="text-[16px] font-bold text-[var(--black)] block">
                              {proj.title}
                            </span>
                            <span className="text-[14px] leading-[1.6] text-[var(--black)] block">
                              {proj.description}
                            </span>
                          </div>
                          <Badge variant={proj.is_completed ? "success" : "outline"} className="shrink-0">
                            {proj.is_completed ? "Completed" : "Optional until done"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div>
                            <label className="text-[13px] font-semibold text-[var(--black)] flex items-center mb-2">
                              <Github className="h-4 w-4 mr-1.5" strokeWidth={1.75} /> GitHub Repo URL
                            </label>
                            {isReadOnly ? (
                              proj.github_url ? (
                                <a
                                  href={proj.github_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[14px] font-medium text-[var(--black)] underline inline-flex items-center break-all"
                                >
                                  {proj.github_url}{" "}
                                  <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                                </a>
                              ) : (
                                <span className="text-[14px] text-[var(--black)]">None submitted</span>
                              )
                            ) : (
                              <Input
                                type="url"
                                placeholder="https://github.com/..."
                                defaultValue={proj.github_url}
                                onBlur={(e) => handleProjectUrlChange(proj, "github_url", e.target.value)}
                              />
                            )}
                          </div>

                          <div>
                            <label className="text-[13px] font-semibold text-[var(--black)] flex items-center mb-2">
                              <Globe className="h-4 w-4 mr-1.5" strokeWidth={1.75} /> Deployed Link / Demo
                            </label>
                            {isReadOnly ? (
                              proj.deployed_url ? (
                                <a
                                  href={proj.deployed_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[14px] font-medium text-[var(--black)] underline inline-flex items-center break-all"
                                >
                                  {proj.deployed_url}{" "}
                                  <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                                </a>
                              ) : (
                                <span className="text-[14px] text-[var(--black)]">None submitted</span>
                              )
                            ) : (
                              <Input
                                type="url"
                                placeholder="https://..."
                                defaultValue={proj.deployed_url}
                                onBlur={(e) => handleProjectUrlChange(proj, "deployed_url", e.target.value)}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
