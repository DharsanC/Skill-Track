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
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      <Header title="Profile & Mentor Access" />

      <div className="flex-1 px-4 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-[1200px] w-full mx-auto space-y-12 lg:space-y-16">
        {/* Editorial Profile Heading */}
        <section className="flex items-center gap-4 border-b-2 border-[var(--black)] pb-8">
          <div className="h-14 w-14 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center font-bold text-[22px] shrink-0">
            {name ? name.charAt(0).toUpperCase() : <User className="h-6 w-6" strokeWidth={1.75} />}
          </div>
          <div>
            <h1 className="text-[32px] font-bold leading-[1.2] tracking-tight text-[var(--black)]">
              {name || "Learner Profile"}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[var(--black)]">
              {profile?.email || "Not signed in"}
            </p>
          </div>
        </section>

        {/* 01: Profile Details Form (Open Editorial Layout) */}
        <section className="space-y-6 max-w-3xl">
          <div className="flex items-baseline gap-3">
            <span className="text-[13px] font-mono font-bold text-[var(--black)]">01</span>
            <h2 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--black)]">
              Account &amp; Roadmap Settings
            </h2>
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="text-[14px] font-semibold leading-[1.4] text-[var(--black)] flex items-center mb-2"
                  >
                    <User className="h-4 w-4 mr-2" strokeWidth={1.75} /> Full Name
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
                    className="text-[14px] font-semibold leading-[1.4] text-[var(--black)] flex items-center mb-2"
                  >
                    <Mail className="h-4 w-4 mr-2" strokeWidth={1.75} /> Email Address
                  </label>
                  <Input
                    id="profile-email"
                    value={profile?.email || ""}
                    placeholder="you@example.com"
                    disabled
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <label
                    htmlFor="profile-goal"
                    className="text-[14px] font-semibold leading-[1.4] text-[var(--black)] flex items-center mb-2"
                  >
                    <Target className="h-4 w-4 mr-2" strokeWidth={1.75} /> Career Goal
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
                    className="text-[14px] font-semibold leading-[1.4] text-[var(--black)] flex items-center mb-2"
                  >
                    <Calendar className="h-4 w-4 mr-2" strokeWidth={1.75} /> Start Date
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
                    className="text-[14px] font-semibold leading-[1.4] text-[var(--black)] flex items-center mb-2"
                  >
                    <UserCheck className="h-4 w-4 mr-2" strokeWidth={1.75} /> Mentor Name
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
            </div>

            {!isReadOnly && (
              <div className="mt-8">
                <Button type="submit" isLoading={isSaving}>
                  <Save className="h-4 w-4 mr-2" strokeWidth={1.75} /> Save Profile Details
                </Button>
              </div>
            )}
          </form>
        </section>

        {/* 02: Deliberate Emphasis Element — Mentor Read-Only Share Link */}
        <section className="rounded-lg border-2 border-[var(--black)] bg-[var(--white)] p-6 sm:p-8 space-y-6 max-w-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Share2 className="h-5 w-5 text-[var(--black)] shrink-0" strokeWidth={1.75} />
              <div>
                <h2 className="text-[22px] font-bold leading-[1.3] text-[var(--black)]">
                  Mentor Read-Only Share Link
                </h2>
                <p className="text-[14px] leading-[1.6] text-[var(--black)]">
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
              className="block text-[14px] font-semibold leading-[1.4] text-[var(--black)] mb-2"
            >
              Secret Share URL
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Input
                id="share-url-input"
                readOnly
                value={shareLink?.is_revoked ? "Link currently revoked" : shareUrl}
                placeholder="Sign in to generate a share link"
                className="font-mono select-all"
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
                    <Check className="h-4 w-4 mr-2" strokeWidth={2} /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" strokeWidth={1.75} /> Copy Link
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="border-t border-[var(--black)] pt-4 space-y-2 text-[14px] leading-[1.6]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--black)]">
              <span className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} /> Server-side Token Validation
              </span>
              {shareLink?.created_at && (
                <span className="font-mono text-[12px]">
                  Created: {formatDate(shareLink.created_at)}
                </span>
              )}
            </div>
            <p className="text-[14px] leading-[1.6] text-[var(--black)] max-w-[65ch]">
              Mentors who visit this link do not need an account. They will see your 12-week roadmap, daily problem solutions, and project repositories in read-only mode.
            </p>
          </div>

          {!isReadOnly && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--black)]">
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" size="sm" onClick={handleRegenerate}>
                  <RefreshCw className="h-4 w-4 mr-2" strokeWidth={1.75} />
                  Regenerate Token
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={!shareLink || shareLink.is_revoked}
                  onClick={handleRevoke}
                >
                  <Ban className="h-4 w-4 mr-2" strokeWidth={1.75} />
                  Revoke Access
                </Button>
              </div>

              {shareUrl && !shareLink?.is_revoked && (
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--black)] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] rounded-lg px-2"
                >
                  Preview Mentor View <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
                </a>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
