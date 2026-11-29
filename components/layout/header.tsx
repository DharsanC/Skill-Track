"use client";

import React from "react";
import { ThemeToggle } from "./theme-toggle";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { formatTime } from "@/lib/utils";
import { LogOut, Check, RefreshCw, AlertCircle, Sparkles } from "lucide-react";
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
    <header className="h-16 border-b border-border/80 bg-card/40 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h1 className="text-base sm:text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
          {title}
        </h1>
      </div>

      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Save Status / Last Updated indicator */}
        <div className="hidden sm:flex items-center space-x-2 text-xs text-muted-foreground border-r border-border pr-4">
          {saveStatus === "saving" && (
            <span className="flex items-center text-amber-600 dark:text-amber-400 font-medium">
              <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" /> Saving...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium">
              <Check className="h-3.5 w-3.5 mr-1" /> All saved
            </span>
          )}
          {saveStatus === "error" && (
            <span className="flex items-center text-rose-600 dark:text-rose-400 font-medium">
              <AlertCircle className="h-3.5 w-3.5 mr-1" /> Error saving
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
          <div className="flex items-center space-x-2 pl-1">
            <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-semibold border border-indigo-200 dark:border-indigo-800">
              {profile.name ? profile.name.charAt(0).toUpperCase() : "A"}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              title="Sign Out"
              aria-label="Sign Out"
              className="text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
