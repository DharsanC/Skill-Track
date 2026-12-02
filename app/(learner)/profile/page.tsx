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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
      <Header title="Learner Profile & Mentor Access" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-4xl w-full mx-auto space-y-8 sm:space-y-12">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center font-bold text-[18px] shrink-0">
                {name ? name.charAt(0).toUpperCase() : <User className="h-5 w-5" strokeWidth={1.75} />}
              </div>
              <div>
                <CardTitle>{name || "Learner Profile"}</CardTitle>
                <CardDescription>{profile?.email || "Not signed in"}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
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
                <div className="flex justify-end pt-6 mt-8 border-t border-[var(--black)]">
                  <Button type="submit" isLoading={isSaving}>
                    <Save className="h-4 w-4 mr-2" strokeWidth={1.75} /> Save Profile Details
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Mentor Share Link Controls Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)] shrink-0">
                  <Share2 className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <CardTitle>Mentor Read-Only Share Link</CardTitle>
                  <CardDescription>
                    Remote access token for your mentor, validated server-side.
                  </CardDescription>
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
          </CardHeader>

          <CardContent className="space-y-6">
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

            <div className="p-4 rounded-lg border border-[var(--black)] text-[14px] leading-[1.6] space-y-2">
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
