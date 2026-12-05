"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { useSkillTrack } from "@/lib/context/skill-track-context";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { broadcastDevMode, setSavedDevMode } from "@/lib/dev-mode-client";

export default function SettingsPage() {
  const { isProfessor, isReadOnly } = useSkillTrack();
  const { success, error } = useToast();

  const [devMode, setDevMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmEnable, setConfirmEnable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchMode() {
      try {
        const res = await fetch("/api/settings/dev-mode", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            const val = Boolean(data.developmentMode);
            setDevMode(val);
            setSavedDevMode(val);
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchMode();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isProfessor || isReadOnly) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Header title="Settings" isReadOnly={true} />
        <div className="flex-1 px-4 sm:px-8 py-12 max-w-[800px] w-full mx-auto">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-[15px] font-semibold text-[var(--text-primary)]">
              Settings are only available to the Learner.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const updateMode = async (nextValue: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings/dev-mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ developmentMode: nextValue }),
      });
      if (!res.ok) {
        throw new Error("Failed to update");
      }
      const data = await res.json();
      const val = Boolean(data.developmentMode);
      setDevMode(val);
      broadcastDevMode(val);
      setConfirmEnable(false);
      success(
        val ? "Development Mode enabled" : "Development Mode disabled",
        val
          ? "Professor access is now blocked."
          : "Professor login is available again."
      );
    } catch {
      error("Failed to update Development Mode");
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchClick = () => {
    if (loading || saving) return;
    if (!devMode) {
      setConfirmEnable(true);
    } else {
      updateMode(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header title="Settings" />

      <div className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-[900px] w-full mx-auto space-y-6">
        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <h1 className="text-[26px] sm:text-[30px] font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
            Settings
          </h1>
        </section>

        <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-[60ch]">
              <label
                htmlFor="dev-mode-switch"
                className="text-[16px] font-bold text-[var(--text-primary)] block cursor-pointer"
              >
                Development Mode
              </label>
              <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                Temporarily blocks Professor login and active Professor sessions while you are making updates. Your own learner access is unaffected.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-[12px] font-mono font-bold uppercase ${
                  devMode ? "text-[var(--status-warning)]" : "text-[var(--text-muted)]"
                }`}
              >
                {loading ? "..." : devMode ? "ON" : "OFF"}
              </span>
              <button
                id="dev-mode-switch"
                type="button"
                role="switch"
                aria-checked={devMode}
                aria-label="Development Mode"
                disabled={loading || saving}
                onClick={handleSwitchClick}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] disabled:opacity-50 ${
                  devMode ? "bg-[var(--status-warning)]" : "bg-[var(--bg-muted)]"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-150 ${
                    devMode ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>

          {confirmEnable && (
            <div
              role="alertdialog"
              aria-label="Confirm Development Mode"
              className="rounded-md border border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--text-primary)]">
                <ShieldAlert className="h-4 w-4 text-[var(--status-warning)] shrink-0" strokeWidth={2} />
                <span>Professor access will be blocked while Development Mode is ON. Continue?</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmEnable(false)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => updateMode(true)}
                  isLoading={saving}
                >
                  Turn ON
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
