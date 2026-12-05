"use client";

import React, { useState, useRef, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  TrendingUp,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowLeft,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { clearSwRuntimeCaches } from "@/lib/offline-store";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  DEV_MODE_CHANNEL,
  DEV_MODE_STORAGE_KEY,
  MAINTENANCE_MESSAGE,
  MAINTENANCE_TITLE,
  fetchLiveDevMode,
  getSavedDevMode,
  setSavedDevMode,
} from "@/lib/dev-mode-client";

type LoginMode = "learner" | "professor";

function LoginContent() {
  const searchParams = useSearchParams();
  const isDevModeRedirect = searchParams.get("dev_mode") === "1";

  const [mode, setMode] = useState<LoginMode>(isDevModeRedirect ? "professor" : "learner");
  const [devMode, setDevMode] = useState<boolean>(
    () => isDevModeRedirect || getSavedDevMode()
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profPassword, setProfPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showProfPassword, setShowProfPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const hasSwitchedRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const profPasswordInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const supabase = createClient();

  const checkDevMode = useCallback(async () => {
    const val = await fetchLiveDevMode();
    setDevMode(val);
    return val;
  }, []);

  useEffect(() => {
    checkDevMode();

    let ch: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        ch = new BroadcastChannel(DEV_MODE_CHANNEL);
        ch.onmessage = (event) => {
          if (typeof event.data?.developmentMode === "boolean") {
            setSavedDevMode(event.data.developmentMode);
            setDevMode(event.data.developmentMode);
          }
        };
      }
    } catch {
      // ignore
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === DEV_MODE_STORAGE_KEY) {
        setDevMode(e.newValue === "true");
      }
    };
    const onFocusOrOnline = () => {
      void checkDevMode();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkDevMode();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrOnline);
    window.addEventListener("online", onFocusOrOnline);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      ch?.close();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrOnline);
      window.removeEventListener("online", onFocusOrOnline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [checkDevMode]);

  // Light polling while on Professor view so maintenance lift/start is reflected immediately
  useEffect(() => {
    if (mode !== "professor") return;
    const interval = setInterval(() => {
      void checkDevMode();
    }, 5000);
    return () => clearInterval(interval);
  }, [mode, checkDevMode]);

  useEffect(() => {
    if (!hasSwitchedRef.current) return;
    if (mode === "professor") {
      profPasswordInputRef.current?.focus();
    } else {
      emailInputRef.current?.focus();
    }
  }, [mode, devMode]);

  const switchMode = async (nextMode: LoginMode) => {
    hasSwitchedRef.current = true;
    setErrorMsg("");
    if (nextMode === "professor") {
      await checkDevMode();
    }
    setMode(nextMode);
    setAnnouncement(
      nextMode === "professor"
        ? "Switched to Professor sign in, read-only view."
        : "Switched to Learner sign in."
    );
  };

  const handleLearnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase is not configured for this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy."
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("failed to fetch")) {
          setErrorMsg(
            "Unable to reach Supabase Auth (Failed to fetch). Check that your Supabase project is active and your NEXT_PUBLIC_SUPABASE_URL is valid."
          );
        } else if (error.message.toLowerCase().includes("email not confirmed")) {
          setErrorMsg(
            "This account email is not confirmed. Confirm the user in Supabase Auth or disable email confirmation."
          );
        } else {
          setErrorMsg(error.message);
        }
      } else if (data.session) {
        await clearSwRuntimeCaches();
        router.refresh();
        router.push("/dashboard");
      }
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred.";
      if (msg.toLowerCase().includes("failed to fetch")) {
        setErrorMsg(
          "Unable to reach Supabase Auth (Failed to fetch). Check that your Supabase project is active and your NEXT_PUBLIC_SUPABASE_URL is valid."
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfessorLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const isBlocked = await checkDevMode();
    if (isBlocked) {
      return;
    }

    if (!profPassword) {
      setErrorMsg("Password is required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/professor/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: profPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (data?.developmentMode) {
        setSavedDevMode(true);
        setDevMode(true);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data?.error || "Incorrect password");
        return;
      }

      await clearSwRuntimeCaches();
      router.refresh();
      router.push("/dashboard");
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] bg-blueprint-grid text-[var(--text-primary)]">
      {/* Screen reader announcement on view switch */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Top Bar */}
      <header className="w-full px-4 sm:px-8 pt-6 flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
        >
          <div className="h-9 w-9 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shadow-sm flex items-center justify-center">
            <TrendingUp className="h-4 w-4" strokeWidth={2} />
          </div>
          <div>
            <span className="text-[16px] font-bold tracking-tight text-[var(--text-primary)] block leading-none">
              Skill Track
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)] block mt-0.5">
              12-Week AI Engineer Plan
            </span>
          </div>
        </Link>

        <ThemeToggle />
      </header>

      {/* Centered Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[420px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-md">
          <div className="mb-6">
            <h1 className="text-[24px] font-bold leading-[1.25] tracking-tight text-[var(--text-primary)]">
              {mode === "professor"
                ? devMode
                  ? MAINTENANCE_TITLE
                  : "Professor sign in"
                : "Welcome back"}
            </h1>
            {!(mode === "professor" && devMode) && (
              <p className="text-[14px] leading-[1.55] text-[var(--text-secondary)] mt-1.5">
                {mode === "professor"
                  ? "Enter the professor password to open a read-only view of the learning plan."
                  : "Sign in to continue your 12-week AI Engineer roadmap."}
              </p>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-md border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--status-danger)] text-[13px] leading-[1.45] flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2} />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === "learner" ? (
            <form onSubmit={handleLearnerLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-semibold leading-[1.4] text-[var(--text-primary)] mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.75}
                  />
                  <Input
                    ref={emailInputRef}
                    id="login-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[13px] font-semibold leading-[1.4] text-[var(--text-primary)] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.75}
                  />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Button type="submit" size="lg" className="w-full" isLoading={loading}>
                  Sign in <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => switchMode("professor")}
                >
                  <GraduationCap className="mr-2 h-4 w-4" strokeWidth={1.75} />
                  Professor Login
                </Button>
              </div>
            </form>
          ) : devMode ? (
            <div className="space-y-4">
              <div
                role="status"
                className="p-4 rounded-md border border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] text-[var(--text-primary)] text-[13px] leading-[1.55] flex items-start gap-2.5"
              >
                <Wrench className="h-4 w-4 shrink-0 mt-0.5 text-[var(--status-warning)]" strokeWidth={2} />
                <span>{MAINTENANCE_MESSAGE}</span>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="w-full"
                onClick={() => switchMode("learner")}
              >
                <ArrowLeft className="mr-2 h-4 w-4" strokeWidth={1.75} />
                Back to Learner Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleProfessorLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="professor-password"
                  className="block text-[13px] font-semibold leading-[1.4] text-[var(--text-primary)] mb-1.5"
                >
                  Professor password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
                    strokeWidth={1.75}
                  />
                  <Input
                    ref={profPasswordInputRef}
                    id="professor-password"
                    type={showProfPassword ? "text" : "password"}
                    required
                    placeholder="Enter professor password"
                    value={profPassword}
                    onChange={(e) => setProfPassword(e.target.value)}
                    className="pl-10 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowProfPassword((prev) => !prev)}
                    aria-label={showProfPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    {showProfPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Button type="submit" size="lg" className="w-full" isLoading={loading}>
                  Sign in <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  className="w-full"
                  onClick={() => switchMode("learner")}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" strokeWidth={1.75} />
                  Back to Learner Login
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
