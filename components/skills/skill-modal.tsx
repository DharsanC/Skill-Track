"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skill, SkillLevel, SkillStatus } from "@/lib/types";

interface SkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (skill: {
    name: string;
    category: string;
    level: SkillLevel;
    status: SkillStatus;
    notes: string;
  }) => Promise<void>;
  initialData?: Skill | null;
}

const CATEGORIES = [
  "Core Programming",
  "Software Engineering",
  "Computer Science",
  "Mathematics",
  "Data Engineering",
  "Data Science",
  "Machine Learning",
  "Deep Learning",
  "NLP & GenAI",
  "AI Engineering",
  "Backend Engineering",
  "DevOps & MLOps",
  "Other",
];

const LEVELS: SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Proficient",
  "Advanced",
  "Mastered",
];

const STATUSES: SkillStatus[] = ["Not Started", "In Progress", "Completed"];

export function SkillModal({ isOpen, onClose, onSave, initialData }: SkillModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Core Programming");
  const [level, setLevel] = useState<SkillLevel>("Intermediate");
  const [status, setStatus] = useState<SkillStatus>("In Progress");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCategory(initialData.category);
      setLevel(initialData.level);
      setStatus(initialData.status);
      setNotes(initialData.notes || "");
    } else {
      setName("");
      setCategory("AI Engineering");
      setLevel("Intermediate");
      setStatus("In Progress");
      setNotes("");
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    await onSave({
      name: name.trim(),
      category,
      level,
      status,
      notes: notes.trim(),
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Skill" : "Add New Skill"}
      description="Track and calibrate your AI Engineer competencies."
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label htmlFor="skill-name" className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
              Skill Name
            </label>
            <Input
              id="skill-name"
              type="text"
              required
              placeholder="e.g. PyTorch Autograd, Vector Indexing"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className={!initialData ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : ""}>
            <div>
              <label htmlFor="skill-category" className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                Category
              </label>
              <select
                id="skill-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[14px] text-[var(--text-primary)] shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:border-[var(--accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/20"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {!initialData && (
              <div>
                <label htmlFor="skill-level" className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
                  Proficiency Level
                </label>
                <select
                  id="skill-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="flex h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[14px] text-[var(--text-primary)] shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:border-[var(--accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/20"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
              Learning Status
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STATUSES.map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => setStatus(st)}
                  className={`h-10 px-3 rounded-md text-[13px] font-semibold border text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] ${
                    status === st
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border-transparent shadow-sm"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="skill-notes" className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5">
              Notes &amp; References
            </label>
            <Textarea
              id="skill-notes"
              placeholder="Subtopics covered, references, practical application notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-6 border-t border-[var(--border-subtle)]">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            {initialData ? "Save Changes" : "Create Skill"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
