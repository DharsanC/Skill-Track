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
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="Skills Inventory" />

      <div className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1200px] w-full mx-auto space-y-12">
        {/* Editorial Page Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b-2 border-[var(--black)] pb-8">
          <div className="space-y-2 max-w-[65ch]">
            <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.2] tracking-tight text-[var(--black)] flex items-center gap-3">
              <Sparkles className="h-7 w-7 shrink-0" strokeWidth={1.75} />
              Skills &amp; Competencies
            </h1>
            <p className="text-[16px] leading-[1.6] text-[var(--black)]">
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

        {/* Unboxed Search & Filter Bar */}
        <section aria-label="Filter skills" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--black)]"
              strokeWidth={1.75}
            />
            <Input
              placeholder="Search skills by name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11"
            />
          </div>

          <div>
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex h-12 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] px-4 py-2 text-[16px] text-[var(--black)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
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
              className="flex h-12 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] px-4 py-2 text-[16px] text-[var(--black)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Not Started">Not Started</option>
            </select>
          </div>
        </section>

        {/* Skills Ruled List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between text-[13px] font-mono font-bold text-[var(--black)]">
            <span>01 • TRACKED COMPETENCIES</span>
            <span>{filteredSkills.length} shown</span>
          </div>

          {filteredSkills.length === 0 ? (
            <div className="py-12 border-t border-b border-[var(--black)] text-center space-y-3">
              <h2 className="text-[20px] font-bold leading-[1.3] text-[var(--black)]">
                {skills.length === 0 ? "No skills added yet" : "No matching skills"}
              </h2>
              <p className="text-[16px] leading-[1.6] text-[var(--black)] max-w-[55ch] mx-auto">
                {skills.length === 0
                  ? "Create your first skill to begin tracking your competency levels."
                  : "Adjust your search query, category, or status filter to view skills."}
              </p>
              {!isReadOnly && skills.length === 0 && (
                <div className="pt-2">
                  <Button onClick={handleOpenAdd}>
                    <Plus className="h-4 w-4 mr-2" strokeWidth={2} />
                    Add Custom Skill
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="border-t border-b border-[var(--black)] divide-y divide-[var(--black)]">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="py-4 min-h-[56px] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                        {skill.name}
                      </h3>
                      <span className="text-[12px] font-mono uppercase tracking-wider font-semibold text-[var(--black)]">
                        {skill.category}
                      </span>
                    </div>
                    {skill.notes && (
                      <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
                        {skill.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <span className="text-[13px] font-mono text-[var(--black)]">
                      Level: <strong className="font-bold">{skill.level}</strong>
                    </span>

                    <Badge
                      variant={
                        skill.status === "Completed"
                          ? "success"
                          : skill.status === "In Progress"
                          ? "default"
                          : "outline"
                      }
                    >
                      {skill.status}
                    </Badge>

                    {!isReadOnly && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleOpenEdit(skill)}
                          title="Edit Skill"
                          aria-label={`Edit ${skill.name}`}
                        >
                          <Edit2 className="h-4 w-4" strokeWidth={1.75} />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDeleteSkill(skill)}
                          title="Delete Skill"
                          aria-label={`Delete ${skill.name}`}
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
