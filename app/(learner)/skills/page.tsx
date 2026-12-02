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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
      <Header title="AI Engineer Skills Inventory" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto space-y-8">
        {/* Top Header & Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-[65ch]">
            <h2 className="text-[22px] font-bold leading-[1.3] tracking-tight text-[var(--black)] flex items-center gap-2">
              <Sparkles className="h-5 w-5" strokeWidth={1.75} />
              Skills &amp; Competencies
            </h2>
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
        </div>

        {/* Filters & Search Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[var(--white)] p-4 rounded-lg border border-[var(--black)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--black)]" strokeWidth={1.75} />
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
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.length === 0 ? (
            <div className="col-span-full p-8 rounded-lg border-2 border-dashed border-[var(--black)] text-center space-y-3">
              <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)]">
                {skills.length === 0 ? "No skills added yet" : "No matching skills"}
              </h3>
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
            filteredSkills.map((skill) => (
              <Card
                key={skill.id}
                className="border border-[var(--black)] bg-[var(--white)] flex flex-col justify-between"
              >
                <CardHeader className="p-6 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[12px] font-mono uppercase tracking-wider font-bold text-[var(--black)]">
                      {skill.category}
                    </span>
                    <Badge
                      variant={
                        skill.status === "Completed"
                          ? "success"
                          : skill.status === "In Progress"
                          ? "default"
                          : "outline"
                      }
                      className="shrink-0"
                    >
                      {skill.status}
                    </Badge>
                  </div>
                  <h3 className="text-[18px] font-bold leading-[1.3] text-[var(--black)] mt-2">
                    {skill.name}
                  </h3>
                </CardHeader>

                <CardContent className="p-6 pt-2 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="text-[14px] leading-[1.6] text-[var(--black)] line-clamp-3">
                    {skill.notes ? (
                      <p>{skill.notes}</p>
                    ) : (
                      <span>No notes added yet.</span>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[var(--black)] flex items-center justify-between gap-2">
                    <span className="text-[13px] font-mono text-[var(--black)]">
                      Level: <strong className="font-bold">{skill.level}</strong>
                    </span>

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
                </CardContent>
              </Card>
            ))
          )}
        </div>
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
