"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp, ArrowRight, Lock, Mail, AlertCircle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--white)] text-[var(--black)]">
      {/* Top Bar: Brand top-left */}
      <header className="w-full px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
        >
          <div className="h-9 w-9 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center">
            <TrendingUp className="h-4 w-4" strokeWidth={2} />
          </div>
          <span className="text-[18px] font-bold tracking-tight text-[var(--black)]">
            Skill Track
          </span>
        </Link>
      </header>

      {/* Centered Login Form */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[400px]">
          <div className="text-center mb-8">
            <h1 className="text-[28px] font-bold leading-[1.3] tracking-tight text-[var(--black)]">
              Welcome back
            </h1>
            <p className="text-[16px] leading-[1.6] text-[var(--black)] mt-2">
              Sign in to continue your 12-week AI Engineer roadmap.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-lg border-2 border-[var(--black)] bg-[var(--white)] text-[var(--black)] text-[14px] leading-[1.4] flex items-start gap-3"
            >
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[14px] font-semibold leading-[1.4] text-[var(--black)] mb-2"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--black)]"
                    strokeWidth={1.75}
                  />
                  <Input
                    id="login-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-11"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[14px] font-semibold leading-[1.4] text-[var(--black)] mb-2"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--black)]"
                    strokeWidth={1.75}
                  />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-11 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Button type="submit" size="lg" className="w-full" isLoading={loading}>
                Sign in <ArrowRight className="ml-2 h-4 w-4" strokeWidth={2} />
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
