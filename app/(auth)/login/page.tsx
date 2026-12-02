"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp, ArrowRight, Lock, Mail, AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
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
            "Unable to reach Supabase Auth (Failed to fetch). Check that your Supabase project is active (not paused), your NEXT_PUBLIC_SUPABASE_URL is valid, and browser Shields/ad-blockers are not blocking *.supabase.co."
          );
        } else if (error.message.toLowerCase().includes("email not confirmed")) {
          setErrorMsg(
            "This account was created before email confirmation was disabled. Confirm existing users in Supabase SQL Editor or disable 'Confirm email' in Supabase Auth → Providers → Email."
          );
        } else {
          setErrorMsg(error.message);
        }
      } else if (data.session) {
        router.refresh();
        router.push("/dashboard");
      }
    } catch (err: any) {
      const msg = err?.message || "An unexpected error occurred.";
      if (msg.toLowerCase().includes("failed to fetch")) {
        setErrorMsg(
          "Unable to reach Supabase Auth (Failed to fetch). Check that your Supabase project is active (not paused), your NEXT_PUBLIC_SUPABASE_URL is valid, and browser Shields/ad-blockers are not blocking *.supabase.co."
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    // Instant demo login bypass for review and evaluation
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col auth-canvas text-foreground">
      {/* Top Bar: Brand top-left, Theme toggle top-right */}
      <header className="w-full px-5 sm:px-8 pt-6 flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            <TrendingUp className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-foreground">
            Skill Track
          </span>
        </Link>

        <ThemeToggle />
      </header>

      {/* Centered Form Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[380px] space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-foreground">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in to continue where you left off.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-surface-alt border border-border-strong text-foreground text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-foreground">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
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

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-semibold text-foreground">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" size="lg" className="w-full" isLoading={loading}>
                Sign in <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            New to Skill Track?{" "}
            <Link
              href="/signup"
              className="font-semibold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Create an account
            </Link>
          </p>

          <div className="pt-2 space-y-3">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                <span className="bg-background px-3 text-muted-foreground">Demo / Instant Preview</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleDemoLogin}
              className="w-full text-xs font-medium"
            >
              Continue as Learner (Alex Vance)
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
