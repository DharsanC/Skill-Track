"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import {
  User,
  Mail,
  Target,
  Calendar,
  Save,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  const { profile, updateProfile, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [name, setName] = useState(profile?.name || "");
  const [goal, setGoal] = useState(profile?.goal || "");
  const [startDate, setStartDate] = useState(profile?.start_date || "");
  const [mentorName, setMentorName] = useState(profile?.mentor_name || "");
  const [isSaving, setIsSaving] = useState(false);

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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Profile" isReadOnly={isReadOnly} />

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
      </div>
    </div>
  );
}
