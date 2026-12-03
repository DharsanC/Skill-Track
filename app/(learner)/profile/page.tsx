"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  const { profile, shareLink, updateProfile, regenerateShareLink, revokeShareLink, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [name, setName] = useState(profile?.name || "");
  const [goal, setGoal] = useState(profile?.goal || "");
  const [startDate, setStartDate] = useState(profile?.start_date || "");
  const [mentorName, setMentorName] = useState(profile?.mentor_name || "");
  const [isSaving, setIsSaving] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setGoal(profile.goal || "");
      setStartDate(profile.start_date || "");
      setMentorName(profile.mentor_name || "");
    } else {
      setName("");
      setGoal("");
      setStartDate("");
      setMentorName("");
    }
  }, [profile]);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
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
    if (
      window.confirm(
        "Regenerating the link will immediately revoke the old link. Any mentor using the previous URL will lose access. Continue?"
      )
    ) {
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
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Profile & Mentor Access" />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[1000px] w-full mx-auto space-y-6">
        {/* Profile Header */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm flex items-center gap-4">
          <div className="h-14 w-14 rounded-lg bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/20 flex items-center justify-center font-bold text-[22px] shrink-0">
            {name ? name.charAt(0).toUpperCase() : <User className="h-6 w-6" strokeWidth={1.75} />}
          </div>
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
              {name || "Learner Profile"}
            </h1>
            <p className="text-[14px] text-[var(--text-secondary)] mt-0.5">
              {profile?.email || "Not signed in"}
            </p>
          </div>
        </section>

        {/* Account & Roadmap Settings */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-[18px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
              Account &amp; Roadmap Settings
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
              Updating your start date automatically recalculates all 84 target calendar dates.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5"
                >
                  <User className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Full Name
                </label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5"
                >
                  <Mail className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Email Address
                </label>
                <Input
                  id="profile-email"
                  value={profile?.email || ""}
                  placeholder="you@example.com"
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="profile-goal"
                  className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5"
                >
                  <Target className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Career Goal
                </label>
                <Input
                  id="profile-goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="Your target role"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="profile-start-date"
                  className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5"
                >
                  <Calendar className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Start Date
                </label>
                <Input
                  id="profile-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={isReadOnly}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="profile-mentor"
                  className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center mb-1.5"
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1.5 text-[var(--text-muted)]" strokeWidth={1.75} /> Mentor Name
                </label>
                <Input
                  id="profile-mentor"
                  value={mentorName}
                  onChange={(e) => setMentorName(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="Your mentor's name"
                />
              </div>
            </div>

            {!isReadOnly && (
              <div className="pt-1">
                <Button type="submit" isLoading={isSaving}>
                  <Save className="h-4 w-4 mr-2" strokeWidth={1.75} /> Save Profile Details
                </Button>
              </div>
            )}
          </form>
        </section>

        {/* Mentor Read-Only Share Link */}
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                <Share2 className="h-4 w-4" strokeWidth={2} />
              </div>
              <div>
                <h2 className="text-[18px] font-bold leading-[1.3] text-[var(--text-primary)]">
                  Mentor Read-Only Share Link
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Remote access token for your mentor, validated server-side.
                </p>
              </div>
            </div>

            <Badge variant={shareLink && !shareLink.is_revoked ? "success" : "warning"}>
              {shareLink && !shareLink.is_revoked
                ? "Active Share Link"
                : shareLink
                ? "Access Revoked"
                : "No Link"}
            </Badge>
          </div>

          <div>
            <label
              htmlFor="share-url-input"
              className="block text-[13px] font-semibold text-[var(--text-primary)] mb-1.5"
            >
              Secret Share URL
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Input
                id="share-url-input"
                readOnly
                value={shareLink?.is_revoked ? "Link currently revoked" : shareUrl}
                placeholder="Sign in to generate a share link"
                className="font-mono text-[13px] select-all"
              />
              <Button
                type="button"
                variant="outline"
                disabled={!shareLink || shareLink.is_revoked}
                onClick={handleCopyShareLink}
                className="shrink-0"
              >
                {hasCopied ? (
                  <>
                    <Check className="h-4 w-4 mr-2 text-[var(--status-success)]" strokeWidth={2} /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" strokeWidth={1.75} /> Copy Link
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-1.5 text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-primary)]">
              <span className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" strokeWidth={1.75} /> Server-side Token Validation
              </span>
              {shareLink?.created_at && (
                <span className="font-mono tabular-nums text-[12px] text-[var(--text-muted)]">
                  Created: {formatDate(shareLink.created_at)}
                </span>
              )}
            </div>
            <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[65ch]">
              Mentors who visit this link do not need an account. They will see your 12-week roadmap, daily problem solutions, and project repositories in read-only mode.
            </p>
          </div>

          {!isReadOnly && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button type="button" variant="outline" size="sm" onClick={handleRegenerate}>
                  <RefreshCw className="h-3.5 w-3.5 mr-2" strokeWidth={1.75} />
                  Regenerate Token
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={!shareLink || shareLink.is_revoked}
                  onClick={handleRevoke}
                >
                  <Ban className="h-3.5 w-3.5 mr-2" strokeWidth={1.75} />
                  Revoke Access
                </Button>
              </div>

              {shareUrl && !shareLink?.is_revoked && (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded px-2 py-1"
                >
                  Preview Mentor View <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
