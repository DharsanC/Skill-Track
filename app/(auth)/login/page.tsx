"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, ArrowRight, Lock, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background via-muted/30 to-background p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 items-center justify-center text-white shadow-lg shadow-indigo-500/25 mb-1">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome to Skill Track</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to your persistent 12-week AI Engineer roadmap
          </p>
        </div>

        {/* Card */}
        <Card className="border border-border/80 shadow-xl bg-card/80 backdrop-blur-xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-lg">Sign in to your account</CardTitle>
            <CardDescription>
              Enter your credentials to resume your daily problem solving
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    required
                    placeholder="learner@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">Password</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full mt-2" isLoading={loading}>
                Sign In <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Demo / Instant Preview</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleDemoLogin}
              className="w-full text-xs font-normal"
            >
              Continue as Learner (Alex Vance)
            </Button>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-border/50 py-3 text-xs text-muted-foreground">
            Don&apos;t have an account yet?{" "}
            <Link href="/signup" className="ml-1 text-primary hover:underline font-medium">
              Create an account
            </Link>
          </CardFooter>
        </Card>

        {/* Mentor note */}
        <div className="text-center text-xs text-muted-foreground">
          Are you a mentor? You do not need to log in. Ask your learner for their secret share link.
        </div>
      </div>
    </div>
  );
}
