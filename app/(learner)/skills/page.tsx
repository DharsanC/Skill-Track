"use client";

import React, { useState, useMemo } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { Skill, SkillLevel, SkillStatus } from "@/lib/types";
import { SkillModal } from "@/components/skills/skill-modal";
import { useToast } from "@/components/ui/toast";
import {
  Sparkles,
  Plus,
  Search,
  Edit2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function SkillsPage() {
  const { skills, addSkill, updateSkill, deleteSkill, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    skills.forEach((s) => set.add(s.category));
    return ["All", ...Array.from(set).sort()];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.notes.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = selectedCategory === "All" || s.category === selectedCategory;
      const matchesStatus = selectedStatus === "All" || s.status === selectedStatus;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [skills, searchQuery, selectedCategory, selectedStatus]);

  const handleOpenAdd = () => {
    setEditingSkill(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (skill: Skill) => {
    setEditingSkill(skill);
    setIsModalOpen(true);
  };

  const handleSaveSkill = async (skillData: {
    name: string;
    category: string;
    level: SkillLevel;
    status: SkillStatus;
    notes: string;
  }) => {
    if (editingSkill) {
      const ok = await updateSkill(editingSkill.id, skillData);
      if (ok) {
        success("Skill updated", skillData.name);
      } else {
        error("Failed to update skill");
      }
    } else {
      const ok = await addSkill(skillData);
      if (ok) {
        success("Skill created", skillData.name);
      } else {
        error("Failed to create skill");
      }
    }
  };

  const handleDeleteSkill = async (skill: Skill) => {
    if (isReadOnly) return;
    if (window.confirm(`Are you sure you want to delete "${skill.name}"?`)) {
      const ok = await deleteSkill(skill.id);
      if (ok) {
        success("Skill removed", skill.name);
      } else {
        error("Failed to remove skill");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Skills Inventory" />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1280px] w-full mx-auto space-y-6">
        {/* Page Header */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-[65ch]">
            <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
              <Sparkles className="h-6 w-6 text-[var(--accent-primary)] shrink-0" strokeWidth={2} />
              Skills &amp; Competencies
            </h1>
            <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)]">
              Add, edit, or calibrate skills to match your target AI Engineer role.
            </p>
          </div>

          {!isReadOnly && (
            <Button onClick={handleOpenAdd} className="shrink-0">
              <Plus className="h-4 w-4 mr-2" strokeWidth={2} />
              Add Custom Skill
            </Button>
          )}
        </section>

        {/* Search & Filter Bar */}
        <section aria-label="Filter skills" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
              strokeWidth={1.75}
            />
            <Input
              placeholder="Search skills by name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div>
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[14px] text-[var(--text-primary)] shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:border-[var(--accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/20"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="flex h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-[14px] text-[var(--text-primary)] shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:border-[var(--accent-primary)] focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/20"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Not Started">Not Started</option>
            </select>
          </div>
        </section>

        {/* Skills Table / List */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 flex items-center justify-between text-[12px] font-mono tabular-nums font-semibold text-[var(--text-secondary)]">
            <span>TRACKED COMPETENCIES</span>
            <span>{filteredSkills.length} shown</span>
          </div>

          {filteredSkills.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <h2 className="text-[17px] font-bold text-[var(--text-primary)]">
                {skills.length === 0 ? "No skills added yet" : "No matching skills"}
              </h2>
              <p className="text-[14px] text-[var(--text-secondary)] max-w-[50ch] mx-auto">
                {skills.length === 0
                  ? "Create your first skill to begin tracking your competency levels."
                  : "Adjust your search query, category, or status filter to view skills."}
              </p>
              {!isReadOnly && skills.length === 0 && (
                <div className="pt-1">
                  <Button onClick={handleOpenAdd}>
                    <Plus className="h-4 w-4 mr-2" strokeWidth={2} />
                    Add Custom Skill
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[15px] font-bold leading-[1.3] text-[var(--text-primary)]">
                        {skill.name}
                      </h3>
                      <Badge variant="outline" className="text-[11px]">
                        {skill.category}
                      </Badge>
                    </div>
                    {skill.notes && (
                      <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[65ch]">
                        {skill.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="text-[12px] font-mono text-[var(--text-secondary)]">
                      Level: <strong className="font-semibold text-[var(--text-primary)]">{skill.level}</strong>
                    </span>

                    <Badge
                      variant={
                        skill.status === "Completed"
                          ? "success"
                          : skill.status === "In Progress"
                          ? "indigo"
                          : "secondary"
                      }
                    >
                      {skill.status}
                    </Badge>

                    {!isReadOnly && (
                      <div className="flex items-center gap-1.5 pl-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(skill)}
                          title="Edit Skill"
                          aria-label={`Edit ${skill.name}`}
                        >
                          <Edit2 className="h-4 w-4" strokeWidth={1.75} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteSkill(skill)}
                          title="Delete Skill"
                          aria-label={`Delete ${skill.name}`}
                          className="hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Skill Modal */}
      <SkillModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSkill}
        initialData={editingSkill}
      />
    </div>
  );
}
