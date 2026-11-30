"use client";

import React, { useState, useMemo } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { EvidenceItem } from "@/lib/types";
import { EvidenceModal } from "@/components/evidence/evidence-modal";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import {
  FileCheck2,
  Plus,
  Search,
  ExternalLink,
  Code2,
  Trash2,
  Calendar,
  Sparkles,
  Copy,
  Check,
  Image as ImageIcon,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function EvidencePage() {
  const { evidence, skills, addEvidence, deleteEvidence, isReadOnly, lastError } = useSkillTrack();
  const { success, error } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkillFilter, setSelectedSkillFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  // Map skill id to name
  const skillMap = useMemo(() => {
    const map = new Map<string, string>();
    skills.forEach((s) => map.set(s.id, s.name));
    return map;
  }, [skills]);

  // Filter evidence
  const filteredEvidence = useMemo(() => {
    return evidence.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.problem_statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.solution_approach.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSkill =
        selectedSkillFilter === "All" || item.skill_id === selectedSkillFilter;
      return matchesSearch && matchesSkill;
    });
  }, [evidence, searchQuery, selectedSkillFilter]);

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippetId(id);
    setTimeout(() => setCopiedSnippetId(null), 2000);
  };

  const handleDelete = async (item: EvidenceItem) => {
    if (isReadOnly) return;
    if (window.confirm(`Delete evidence for "${item.title}"?`)) {
      const ok = await deleteEvidence(item.id);
      if (ok) {
        success("Evidence removed", item.title);
      } else {
        error("Failed to remove evidence");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="Problem & Solution Evidence" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-indigo-500" />
              Evidence Repository
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Verified problem solutions, code implementations, and reasoning notes for mentor review.
            </p>
          </div>

          {!isReadOnly && (
            <Button onClick={() => setIsModalOpen(true)} size="sm" className="shadow-sm shrink-0">
              <Plus className="h-4 w-4 mr-1.5" />
              Record New Evidence
            </Button>
          )}
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-card p-3 rounded-2xl border border-border shadow-sm">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search solutions, problem statements, or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs h-9"
            />
          </div>

          <div>
            <select
              value={selectedSkillFilter}
              onChange={(e) => setSelectedSkillFilter(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-input bg-card px-3 py-1 text-xs shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="All">Filter by Linked Skill: All Skills</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Evidence Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredEvidence.length === 0 ? (
            <div className="col-span-full py-16 text-center text-sm text-muted-foreground border border-dashed rounded-2xl p-8">
              <FileCheck2 className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="font-medium text-foreground">No evidence entries recorded yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                You can record evidence from this page or directly from any day&apos;s problem in the Calendar view.
              </p>
            </div>
          ) : (
            filteredEvidence.map((item) => (
              <Card key={item.id} className="border-border/80 bg-card hover:shadow-md transition-all flex flex-col justify-between">
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        {item.week_number && (
                          <Badge variant="indigo" className="font-mono text-[10px] py-0">
                            W{item.week_number} : D{item.day_number || 1}
                          </Badge>
                        )}
                        {item.skill_id && skillMap.get(item.skill_id) && (
                          <Badge variant="outline" className="text-[10px] py-0">
                            {skillMap.get(item.skill_id)}
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-foreground pt-1">
                        {item.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <span className="text-[11px] text-muted-foreground font-mono mr-1">
                        {formatDate(item.date)}
                      </span>
                      {!isReadOnly && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item)}
                          className="h-7 w-7 text-muted-foreground hover:text-rose-600"
                          title="Delete Evidence"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-5 pt-0 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="text-xs text-muted-foreground">
                      <strong className="text-foreground font-medium block mb-0.5">
                        Problem Statement:
                      </strong>
                      <p className="leading-relaxed bg-muted/20 p-2.5 rounded-lg border border-border/40">
                        {item.problem_statement}
                      </p>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      <strong className="text-foreground font-medium block mb-0.5">
                        Solution Approach:
                      </strong>
                      <p className="leading-relaxed">{item.solution_approach}</p>
                    </div>

                    {item.code_snippet && (
                      <div className="rounded-xl overflow-hidden border border-border/80 bg-zinc-950 text-zinc-100 text-xs">
                        <div className="flex items-center justify-between px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 text-[10px] text-zinc-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Code2 className="h-3 w-3" /> Implementation Code
                          </span>
                          <button
                            onClick={() => handleCopyCode(item.id, item.code_snippet)}
                            className="hover:text-white flex items-center gap-1 transition-colors"
                          >
                            {copiedSnippetId === item.id ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{copiedSnippetId === item.id ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                        <pre className="p-3 overflow-x-auto font-mono text-[11px] leading-relaxed max-h-48 scrollbar-thin">
                          <code>{item.code_snippet}</code>
                        </pre>
                      </div>
                    )}

                    {item.screenshot_url && (
                      <div className="text-xs pt-1">
                        <a
                          href={item.screenshot_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-primary hover:underline gap-1 text-[11px]"
                        >
                          <ImageIcon className="h-3.5 w-3.5" /> View Attached Verification Screenshot
                        </a>
                      </div>
                    )}
                  </div>

                  {item.external_link && (
                    <div className="pt-2 border-t border-border/50">
                      <a
                        href={item.external_link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>Inspect Repository / Notebook</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <EvidenceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={async (newItem) => {
          const ok = await addEvidence(newItem);
          if (ok) success("Evidence saved to database", newItem.title);
          else error("Failed to save evidence", lastError || undefined);
        }}
      />
    </div>
  );
}
