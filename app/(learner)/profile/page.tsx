"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatTime } from "@/lib/utils";
import {
  User,
  Mail,
  Target,
  Calendar,
  Share2,
  Copy,
  RefreshCw,
  Ban,
  Check,
  ShieldCheck,
  Save,
  UserCheck,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const { profile, shareLink, updateProfile, regenerateShareLink, revokeShareLink, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [name, setName] = useState(profile?.name || "");
  const [goal, setGoal] = useState(profile?.goal || "AI Engineer");
  const [startDate, setStartDate] = useState(profile?.start_date || new Date().toISOString().split("T")[0]);
  const [mentorName, setMentorName] = useState(profile?.mentor_name || "");
  const [isSaving, setIsSaving] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setGoal(profile.goal || "AI Engineer");
      setStartDate(profile.start_date || new Date().toISOString().split("T")[0]);
      setMentorName(profile.mentor_name || "");
    }
  }, [profile]);

  // Construct full share URL
  const origin = typeof window !== "undefined" ? window.location.origin : "https://skill-track.vercel.app";
  const shareUrl = shareLink?.token ? `${origin}/share/${shareLink.token}` : "";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    setIsSaving(true);
    const ok = await updateProfile({
      name,
      goal,
      start_date: startDate,
      mentor_name: mentorName,
    });
    setIsSaving(false);
    if (ok) {
      success("Profile updated", "Your learning calendar dates have adjusted to your start date.");
    } else {
      error("Failed to update profile");
    }
  };

  const handleCopyShareLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setHasCopied(true);
    success("Share link copied to clipboard!", "Share this URL with your mentor for remote read-only access.");
    setTimeout(() => setHasCopied(false), 2500);
  };

  const handleRegenerate = async () => {
    if (isReadOnly) return;
    if (window.confirm("Regenerating the link will immediately revoke the old link. Any mentor using the previous URL will lose access. Continue?")) {
      const token = await regenerateShareLink();
      if (token) {
        success("New secret share link generated!");
      } else {
        error("Failed to regenerate share link");
      }
    }
  };

  const handleRevoke = async () => {
    if (isReadOnly) return;
    if (window.confirm("Revoke mentor access? The current share link will stop working immediately.")) {
      const ok = await revokeShareLink();
      if (ok) {
        success("Share link revoked", "Mentor access has been disabled.");
      } else {
        error("Failed to revoke share link");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header title="Learner Profile & Mentor Access" />

      <div className="flex-1 p-4 sm:p-6 md:p-8 max-w-4xl w-full mx-auto space-y-6">
        {/* Profile Card */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-500/20">
                {name ? name.charAt(0).toUpperCase() : "A"}
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">{name || "Learner Profile"}</CardTitle>
                <CardDescription>{profile?.email || "AI Engineering Journey"}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center">
                    <User className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> Full Name
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isReadOnly}
                    placeholder="Alex Vance"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center">
                    <Mail className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> Email Address
                  </label>
                  <Input
                    value={profile?.email || ""}
                    disabled
                    className="bg-muted/40 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center">
                    <Target className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> Career Goal
                  </label>
                  <Input
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    disabled={isReadOnly}
                    placeholder="AI Engineer"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center">
                    <Calendar className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> Journey Start Date
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    disabled={isReadOnly}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center">
                    <UserCheck className="h-3.5 w-3.5 mr-1 text-muted-foreground" /> Mentor Name
                  </label>
                  <Input
                    value={mentorName}
                    onChange={(e) => setMentorName(e.target.value)}
                    disabled={isReadOnly}
                    placeholder="e.g. Dr. Sarah Chen"
                  />
                </div>
              </div>

              {!isReadOnly && (
                <div className="flex justify-end pt-2 border-t border-border/60">
                  <Button type="submit" size="sm" isLoading={isSaving}>
                    <Save className="h-3.5 w-3.5 mr-1.5" /> Save Profile Details
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Mentor Share Link Controls Card */}
        <Card className="border-border/80 bg-gradient-to-br from-card via-card to-indigo-50/15 dark:to-indigo-950/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400">
                  <Share2 className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Mentor Read-Only Share Link</CardTitle>
                  <CardDescription>
                    Remote access token for your mentor. Validated server-side via cryptographic token.
                  </CardDescription>
                </div>
              </div>

              <Badge
                variant={shareLink && !shareLink.is_revoked ? "success" : "warning"}
                className="text-xs"
              >
                {shareLink && !shareLink.is_revoked ? "Active Share Link" : "Access Revoked"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-1">
            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">Secret Share URL</label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={shareLink?.is_revoked ? "Link currently revoked" : shareUrl}
                  className="font-mono text-xs bg-muted/40 select-all"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!shareLink || shareLink.is_revoked}
                  onClick={handleCopyShareLink}
                  className="shrink-0"
                >
                  {hasCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 mr-1 text-emerald-500" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 mr-1" /> Copy Link
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Link security note and status */}
            <div className="p-3.5 rounded-xl bg-card border border-border/80 text-xs space-y-2">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-500" /> Server-side Token Validation
                </span>
                <span className="font-mono text-[11px]">
                  Created: {formatDate(shareLink?.created_at)}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Mentors who visit this link do not need an account. They will see your entire 12-week roadmap, daily problem solutions, evidence, and project repositories in real-time read-only mode.
              </p>
            </div>

            {/* Link Actions */}
            {!isReadOnly && (
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <div className="flex items-center space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRegenerate}
                    className="text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                    Regenerate Token
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!shareLink || shareLink.is_revoked}
                    onClick={handleRevoke}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Ban className="h-3.5 w-3.5 mr-1.5" />
                    Revoke Access
                  </Button>
                </div>

                {shareUrl && !shareLink?.is_revoked && (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Preview Mentor View <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
