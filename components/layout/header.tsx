"use client";

import React, { useState } from "react";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { LogOut, Check, RefreshCw, AlertCircle, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function Header({ title, isReadOnly = false }: { title: string; isReadOnly?: boolean }) {
  const { saveStatus, profile, isProfessor, prepareLogout } = useSkillTrack();
  const router = useRouter();
  const supabase = createClient();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await prepareLogout();
      if (isProfessor) {
        await fetch("/api/professor/logout", { method: "POST" });
      } else {
        await supabase.auth.signOut();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoggingOut(false);
      setConfirmLogoutOpen(false);
    }
    router.refresh();
    router.push("/login");
  };

  return (
    <>
      <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md px-4 sm:px-8 lg:px-10 flex items-center justify-between sticky top-0 z-30">
      <div className="min-w-0 pr-4 flex items-center gap-3">
        <span className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)] truncate block">
          {title}
        </span>
        {isProfessor && (
          <Badge variant="warning" className="shrink-0 gap-1">
            <Eye className="h-3 w-3" strokeWidth={2} />
            Read-only view
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Save Status indicator */}
        {!isProfessor && saveStatus !== "idle" && (
          <div className="hidden sm:flex items-center text-[12px] leading-none">
            {saveStatus === "saving" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-medium">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={2} /> Saving...
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--status-success-soft)] text-[var(--status-success)] border border-[var(--status-success-border)] font-medium">
                <Check className="h-3.5 w-3.5" strokeWidth={2} /> Saved
              </span>
            )}
            {saveStatus === "error" && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--status-danger-soft)] text-[var(--status-danger)] border border-[var(--status-danger-border)] font-semibold">
                <AlertCircle className="h-3.5 w-3.5" strokeWidth={2} /> Error saving
              </span>
            )}
          </div>
        )}

        <ThemeToggle />

        {/* User / Sign Out */}
        {isProfessor ? (
          <div className="flex items-center gap-2 pl-2 border-l border-[var(--border-subtle)]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmLogoutOpen(true)}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4 mr-1.5" strokeWidth={1.75} />
              Sign out
            </Button>
          </div>
        ) : (
          !isReadOnly &&
          profile && (
            <div className="flex items-center gap-2.5 pl-2 border-l border-[var(--border-subtle)]">
              <div
                className="h-9 w-9 rounded-md bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/20 flex items-center justify-center text-[13px] font-bold"
                aria-label={`Signed in as ${profile.name || "Learner"}`}
                title={profile.name || "Learner"}
              >
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setConfirmLogoutOpen(true)}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            </div>
          )
        )}
      </div>
      </header>

      <Modal
        isOpen={confirmLogoutOpen}
        onClose={() => !loggingOut && setConfirmLogoutOpen(false)}
        title="Log out?"
        description="Are you sure you want to log out?"
        className="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loggingOut}
            onClick={() => setConfirmLogoutOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            isLoading={loggingOut}
            onClick={handleSignOut}
          >
            Log out
          </Button>
        </div>
      </Modal>
    </>
  );
}
