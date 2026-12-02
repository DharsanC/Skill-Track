"use client";

import React from "react";
import { ThemeToggle } from "./theme-toggle";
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
    <header className="h-16 border-b border-border bg-surface/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="min-w-0 pr-3">
        <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Save Status / Last Updated indicator */}
        <div className="hidden sm:flex items-center text-xs text-muted-foreground border-r border-border pr-4">
          {saveStatus === "saving" && (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-alt border border-border text-foreground font-medium">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Saving...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-alt border border-border text-foreground font-medium">
              <Check className="h-3.5 w-3.5" /> All saved
            </span>
          )}
          {saveStatus === "error" && (
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-alt border border-border-strong text-foreground font-semibold">
              <AlertCircle className="h-3.5 w-3.5" /> Error saving
            </span>
          )}
          {saveStatus === "idle" && (
            <span title={`Database trigger updated_at: ${lastUpdated}`}>
              Updated: {formatTime(lastUpdated)}
            </span>
          )}
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User / Sign Out */}
        {!isReadOnly && profile && (
          <div className="flex items-center gap-2 pl-1">
            <div
              className="h-9 w-9 rounded-full bg-surface-alt text-foreground flex items-center justify-center text-xs font-semibold border border-border"
              aria-label={`Signed in as ${profile.name || "Learner"}`}
            >
              {profile.name ? profile.name.charAt(0).toUpperCase() : "A"}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              title="Sign Out"
              aria-label="Sign Out"
              className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
