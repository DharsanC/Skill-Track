"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp, ArrowRight, Lock, Mail, User, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function getPasswordStrength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
}

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!isSupabaseConfigured()) {
      setErrorMsg(
        "Supabase is not configured for this deployment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy."
      );
      return;
    }

    setLoading(true);

    try {
      const apiRes = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name: name || email.split("@")[0],
        }),
      });

      if (apiRes.status !== 501) {
        const apiData = await apiRes.json();
        if (!apiRes.ok) {
          const errText = apiData?.error || "Failed to create account.";
          if (errText.toLowerCase().includes("database error")) {
            setErrorMsg(
              "Database trigger error in Supabase: Please run the quick fix in your Supabase SQL Editor (supabase/fix_signup_trigger.sql) to allow new accounts to register."
            );
          } else {
            setErrorMsg(errText);
          }
          return;
        }

        // Immediately sign in without email confirmation
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setErrorMsg(signInError.message);
        } else if (signInData.session) {
          router.refresh();
          router.push("/dashboard");
        }
        return;
      }

      // Fallback when SUPABASE_SERVICE_ROLE_KEY is not set on server
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split("@")[0],
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes("database error saving new user")) {
          setErrorMsg(
            "Database trigger error in Supabase: Please run the quick fix in your Supabase SQL Editor (supabase/fix_signup_trigger.sql) to allow new accounts to register."
          );
        } else if (error.message.toLowerCase().includes("failed to fetch")) {
          setErrorMsg(
            "Unable to reach Supabase Auth (Failed to fetch). Check that your Supabase project is active (not paused), your NEXT_PUBLIC_SUPABASE_URL is valid, and browser Shields/ad-blockers are not blocking *.supabase.co."
          );
        } else {
          setErrorMsg(error.message);
        }
      } else if (data.session) {
        router.refresh();
        router.push("/dashboard");
      } else {
        setSuccessMsg(
          "Account created! Disable 'Confirm email' in Supabase Auth → Providers → Email to sign in immediately without confirmation."
        );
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
          <div className="text-center">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-foreground">
              Create your account
            </h1>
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

          {successMsg && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-surface-alt border border-border text-foreground text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-semibold text-foreground">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="signup-name"
                  type="text"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-semibold text-foreground">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="signup-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="signup-password" className="block text-xs font-semibold text-foreground">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="Create a password"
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

              {/* Password strength meter (strictly 9-color palette) */}
              {password.length > 0 && (
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1 grid grid-cols-4 gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((segment) => (
                      <div
                        key={segment}
                        className={`h-1 rounded-full transition-all duration-200 ${
                          segment <= strength.score ? "bg-primary" : "bg-surface-alt border border-border"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-muted-foreground shrink-0 min-w-[42px] text-right">
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" size="lg" className="w-full" isLoading={loading}>
                Create account <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </form>

          <div className="pt-2 border-t border-border">
            <p className="text-center text-xs text-muted-foreground pt-4">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
