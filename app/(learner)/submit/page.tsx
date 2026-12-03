"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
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
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Submission & Deliverables" />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Heading + Status Banner */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-[65ch]">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={submission?.status === "submitted" ? "success" : "warning"}>
                {submission?.status === "submitted"
                  ? "Official Submission: Submitted"
                  : submission
                  ? "Status: Draft in Progress"
                  : "Not Initialized"}
              </Badge>
              {submission?.submitted_at && (
                <span className="text-[12px] font-mono tabular-nums text-[var(--text-secondary)]">
                  Submitted {formatDate(submission.submitted_at)} at {formatTime(submission.submitted_at)}
                </span>
              )}
            </div>
            <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
              Portfolio &amp; Deliverables
            </h1>
            <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">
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
        </section>

        {/* Deliverables Overview */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Completed Tasks"
            value={`${completedProjectsCount}/36`}
            subtitle="Weekly synthesis projects"
            progressValue={(completedProjectsCount / 36) * 100}
            icon={CheckCircle2}
          />
          <StatCard
            title="Repositories Provided"
            value={`${projectsWithRepos}/36`}
            subtitle="Verified GitHub URLs"
            progressValue={(projectsWithRepos / 36) * 100}
            icon={Github}
          />
          <StatCard
            title="Mentor Visibility"
            value="Live"
            subtitle="Synced via share token"
            icon={Globe}
          />
        </section>

        {/* Reflection Notes */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
              Strategic Notes &amp; Execution Plan
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] max-w-[65ch]">
              Summarize your technical choices, core focus areas, and time allocation across the curriculum.
            </p>
          </div>

          <div className="space-y-5 max-w-3xl">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="skills-note"
                  className="text-[13px] font-semibold text-[var(--text-primary)]"
                >
                  Brief Note on Chosen Skills &amp; Specialization
                </label>
                <span className="font-mono tabular-nums text-[12px] text-[var(--text-muted)]">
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
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="plan-note"
                  className="text-[13px] font-semibold text-[var(--text-primary)]"
                >
                  12-Week Roadmap Reflection &amp; Execution Plan
                </label>
                <span className="font-mono tabular-nums text-[12px] text-[var(--text-muted)]">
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
              <div>
                <Button onClick={handleSaveNotes} isLoading={isSaving}>
                  <Save className="h-4 w-4 mr-2" strokeWidth={1.75} /> Save Reflection Notes
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Per-Week Project Deliverables */}
        <section className="space-y-4">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)] flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2} />
              Weekly Project Deliverables (Weeks 1 to 12)
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5 max-w-[65ch]">
              Each project accepts a verified GitHub repository and optional deployment link upon completion.
            </p>
          </div>

          {weeks.length === 0 ? (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center space-y-1.5 shadow-sm">
              <p className="text-[15px] font-bold text-[var(--text-primary)]">No weekly projects loaded</p>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Sign in with a seeded learner account to manage your 36 weekly project links.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {weeks.map((week) => (
                <div
                  key={week.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono tabular-nums font-bold text-[12px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        W{week.week_number.toString().padStart(2, "0")}
                      </span>
                      <h3 className="text-[15px] font-bold text-[var(--text-primary)]">{week.title}</h3>
                    </div>
                    <span className="text-[12px] font-mono tabular-nums font-semibold text-[var(--text-secondary)]">
                      {(week.projects || []).filter((p) => p.is_completed).length} / 3 Complete
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--border-subtle)]">
                    {(week.projects || []).map((proj) => (
                      <div key={proj.id} className="p-5 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1 max-w-[65ch]">
                            <span className="text-[15px] font-bold text-[var(--text-primary)] block">
                              {proj.title}
                            </span>
                            <span className="text-[13px] leading-[1.55] text-[var(--text-secondary)] block">
                              {proj.description}
                            </span>
                          </div>
                          <Badge variant={proj.is_completed ? "success" : "secondary"} className="shrink-0">
                            {proj.is_completed ? "Completed" : "Optional until done"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5">
                              <Github className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> GitHub Repo URL
                            </label>
                            {isReadOnly ? (
                              proj.github_url ? (
                                <a
                                  href={proj.github_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[13px] font-medium text-[var(--accent-primary)] hover:underline inline-flex items-center break-all"
                                >
                                  {proj.github_url}{" "}
                                  <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                                </a>
                              ) : (
                                <span className="text-[13px] text-[var(--text-muted)]">None submitted</span>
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
                            <label className="text-[12px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5">
                              <Globe className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Deployed Link / Demo
                            </label>
                            {isReadOnly ? (
                              proj.deployed_url ? (
                                <a
                                  href={proj.deployed_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[13px] font-medium text-[var(--accent-primary)] hover:underline inline-flex items-center break-all"
                                >
                                  {proj.deployed_url}{" "}
                                  <ExternalLink className="h-3.5 w-3.5 ml-1.5 shrink-0" strokeWidth={1.75} />
                                </a>
                              ) : (
                                <span className="text-[13px] text-[var(--text-muted)]">None submitted</span>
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
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
