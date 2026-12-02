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
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  CircleDot,
  Clock,
  BookOpen,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    skills.forEach((s) => set.add(s.category));
    return ["All", ...Array.from(set).sort()];
  }, [skills]);

  // Filter skills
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
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="AI Engineer Skills Inventory" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Top Header & Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-foreground" />
              Skills &amp; Competencies
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Curated from the 12-week roadmap. Add, edit, or customize skills to match your target role.
            </p>
          </div>

          {!isReadOnly && (
            <Button onClick={handleOpenAdd} size="sm" className="shadow-sm shrink-0">
              <Plus className="h-4 w-4 mr-1.5" />
              Add Custom Skill
            </Button>
          )}
        </div>

        {/* Filters & Search Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-card p-3 rounded-xl border border-border shadow-sm">
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search skills by name or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-base sm:text-xs"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex h-12 w-full rounded-xl border border-border bg-surface-alt/70 px-3.5 py-2 text-base sm:text-xs text-foreground shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:bg-surface"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  Category: {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="flex h-12 w-full rounded-xl border border-border bg-surface-alt/70 px-3.5 py-2 text-base sm:text-xs text-foreground shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:bg-surface"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Not Started">Not Started</option>
            </select>
          </div>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-muted-foreground">
              No skills match your filters. Try adjusting your search query or category.
            </div>
          ) : (
            filteredSkills.map((skill) => (
              <Card
                key={skill.id}
                className="border-border/80 bg-card hover:shadow-md transition-all flex flex-col justify-between"
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-muted-foreground">
                      {skill.category}
                    </span>
                    <Badge
                      variant={
                        skill.status === "Completed"
                          ? "success"
                          : skill.status === "In Progress"
                          ? "indigo"
                          : "outline"
                      }
                      className="text-[10px] py-0 px-2"
                    >
                      {skill.status}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mt-1">
                    {skill.name}
                  </h3>
                </CardHeader>

                <CardContent className="p-4 pt-1 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="text-xs text-muted-foreground line-clamp-3">
                    {skill.notes ? (
                      <p>{skill.notes}</p>
                    ) : (
                      <span className="italic text-muted-foreground/60">No specific notes added yet.</span>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border/50 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-muted-foreground">
                      Level: <strong className="text-foreground font-medium">{skill.level}</strong>
                    </span>

                    {!isReadOnly && (
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(skill)}
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          title="Edit Skill"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteSkill(skill)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Delete Skill"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
