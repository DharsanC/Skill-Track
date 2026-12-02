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
        <div className="space-y-6">
          <div>
            <label htmlFor="skill-name" className="block text-[14px] font-semibold text-[var(--black)] mb-2">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="skill-category" className="block text-[14px] font-semibold text-[var(--black)] mb-2">
                Category
              </label>
              <select
                id="skill-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex h-12 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] px-4 py-2 text-[16px] text-[var(--black)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="skill-level" className="block text-[14px] font-semibold text-[var(--black)] mb-2">
                Proficiency Level
              </label>
              <select
                id="skill-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="flex h-12 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] px-4 py-2 text-[16px] text-[var(--black)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-[14px] font-semibold text-[var(--black)] mb-2">
              Learning Status
            </span>
            <div className="grid grid-cols-3 gap-2">
              {STATUSES.map((st) => (
                <button
                  type="button"
                  key={st}
                  onClick={() => setStatus(st)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-[13px] font-semibold border text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)] ${
                    status === st
                      ? "bg-[var(--black)] text-[var(--white)] border-[var(--black)]"
                      : "bg-[var(--white)] text-[var(--black)] border-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="skill-notes" className="block text-[14px] font-semibold text-[var(--black)] mb-2">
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

        <div className="flex items-center justify-end gap-3 pt-6 mt-8 border-t border-[var(--black)]">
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
