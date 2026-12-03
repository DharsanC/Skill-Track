"use client";

import React from "react";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { formatTime } from "@/lib/utils";
import { LogOut, Check, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function Header({ title, isReadOnly = false }: { title: string; isReadOnly?: boolean }) {
  const { lastUpdated, saveStatus, profile } = useSkillTrack();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error(e);
    }
    router.push("/login");
  };

  return (
    <header className="h-16 border-b border-[var(--black)] bg-[var(--white)] px-4 sm:px-8 lg:px-12 flex items-center justify-between sticky top-0 z-30">
      <div className="min-w-0 pr-4">
        <span className="text-[14px] font-semibold tracking-tight text-[var(--black)] truncate block">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        {/* Save Status / Last Updated indicator */}
        <div className="hidden sm:flex items-center text-[13px] leading-[1.4] text-[var(--black)]">
          {saveStatus === "saving" && (
            <span className="inline-flex items-center gap-2 font-semibold">
              <RefreshCw className="h-4 w-4 animate-spin" strokeWidth={1.75} /> Saving...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="inline-flex items-center gap-2 font-semibold">
              <Check className="h-4 w-4" strokeWidth={2} /> Saved
            </span>
          )}
          {saveStatus === "error" && (
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border-2 border-[var(--black)] font-bold">
              <AlertCircle className="h-4 w-4" strokeWidth={2} /> Error saving
            </span>
          )}
          {saveStatus === "idle" && profile && (
            <span className="font-mono text-[12px]" title={`Last updated: ${lastUpdated}`}>
              Updated {formatTime(lastUpdated)}
            </span>
          )}
        </div>

        {/* User / Sign Out */}
        {!isReadOnly && profile && (
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center text-[14px] font-bold"
              aria-label={`Signed in as ${profile.name || "Learner"}`}
            >
              {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleSignOut}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
