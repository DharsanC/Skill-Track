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
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Skill Name</label>
          <Input
            type="text"
            required
            placeholder="e.g. PyTorch Autograd, Vector Indexing"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-12 w-full rounded-xl border border-border bg-surface-alt/70 px-3.5 py-2 text-base sm:text-sm text-foreground shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:bg-surface"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Proficiency Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel)}
              className="flex h-12 w-full rounded-xl border border-border bg-surface-alt/70 px-3.5 py-2 text-base sm:text-sm text-foreground shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:bg-surface"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Learning Status</label>
          <div className="grid grid-cols-3 gap-2">
            {STATUSES.map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => setStatus(st)}
                className={`min-h-[44px] sm:min-h-0 py-2 px-3 rounded-lg text-xs font-medium border text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  status === st
                    ? "bg-primary text-primary-foreground border-primary font-semibold"
                    : "border-border bg-surface text-muted-foreground hover:bg-surface-alt hover:text-foreground"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">Notes & References</label>
          <Textarea
            placeholder="Subtopics covered, references, practical application notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[80px] text-xs"
          />
        </div>

        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-border">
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
