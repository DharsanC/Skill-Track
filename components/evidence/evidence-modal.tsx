"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EvidenceItem } from "@/lib/types";
import { useSkillTrack } from "@/lib/context/skill-track-context";

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<EvidenceItem, "id" | "user_id" | "created_at" | "updated_at">) => Promise<void>;
  initialData?: Partial<EvidenceItem> | null;
}

export function EvidenceModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: EvidenceModalProps) {
  const { skills, weeks } = useSkillTrack();

  const [title, setTitle] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [solutionApproach, setSolutionApproach] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [externalLink, setExternalLink] = useState("");
  const [skillId, setSkillId] = useState<string>("");
  const [weekNumber, setWeekNumber] = useState<number | undefined>(undefined);
  const [dayNumber, setDayNumber] = useState<number | undefined>(undefined);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setProblemStatement(initialData.problem_statement || "");
      setSolutionApproach(initialData.solution_approach || "");
      setCodeSnippet(initialData.code_snippet || "");
      setExternalLink(initialData.external_link || "");
      setSkillId(initialData.skill_id || (skills.length > 0 ? skills[0].id : ""));
      setWeekNumber(initialData.week_number ?? 1);
      setDayNumber(initialData.day_number ?? 1);
      setScreenshotUrl(initialData.screenshot_url || "");
      setDate(initialData.date || new Date().toISOString().split("T")[0]);
    } else {
      setTitle("");
      setProblemStatement("");
      setSolutionApproach("");
      setCodeSnippet("");
      setExternalLink("");
      setSkillId(skills.length > 0 ? skills[0].id : "");
      setWeekNumber(1);
      setDayNumber(1);
      setScreenshotUrl("");
      setDate(new Date().toISOString().split("T")[0]);
    }
  }, [initialData, isOpen, skills]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !problemStatement.trim()) return;

    setIsSubmitting(true);
    await onSave({
      title: title.trim(),
      problem_statement: problemStatement.trim(),
      solution_approach: solutionApproach.trim(),
      code_snippet: codeSnippet.trim(),
      external_link: externalLink.trim(),
      skill_id: skillId || null,
      week_number: weekNumber || null,
      day_number: dayNumber || null,
      screenshot_url: screenshotUrl.trim(),
      date,
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData?.title ? "Edit Solution Evidence" : "Record Problem Solved & Evidence"}
      description="Document your solution approach, code implementation, and lessons learned."
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Evidence Title</label>
          <Input
            type="text"
            required
            placeholder="e.g. Solution: Used-Car Price Linear Regression with Residual Analysis"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Problem Statement</label>
          <Textarea
            required
            placeholder="Describe the challenge or paste the real-world scenario requirements..."
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            className="min-h-[75px] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">My Solution or Approach</label>
          <Textarea
            required
            placeholder="Explain how you reasoned through the problem, selected algorithms, and addressed edge cases..."
            value={solutionApproach}
            onChange={(e) => setSolutionApproach(e.target.value)}
            className="min-h-[85px] text-xs"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Code Snippet (Python / SQL / Script)</label>
          <Textarea
            placeholder="def solve_challenge(...):"
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            className="font-mono text-xs min-h-[90px] bg-muted/40"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Linked Skill</label>
            <select
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">None / General</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Linked Week</label>
            <select
              value={weekNumber || 1}
              onChange={(e) => setWeekNumber(Number(e.target.value))}
              className="flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {weeks.map((w) => (
                <option key={w.week_number} value={w.week_number}>
                  Week {w.week_number}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Day Number</label>
            <select
              value={dayNumber || 1}
              onChange={(e) => setDayNumber(Number(e.target.value))}
              className="flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">External Link (GitHub Repo / PR)</label>
            <Input
              type="url"
              placeholder="https://github.com/username/project/..."
              value={externalLink}
              onChange={(e) => setExternalLink(e.target.value)}
              className="text-xs h-9"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Screenshot URL / Storage Image</label>
            <Input
              type="url"
              placeholder="https://... image url or storage path"
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              className="text-xs h-9"
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Save Evidence
          </Button>
        </div>
      </form>
    </Modal>
  );
}
