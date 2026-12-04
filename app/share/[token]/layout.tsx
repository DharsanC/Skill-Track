import React from "react";
import { Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ShareLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-canvas)] bg-blueprint-grid text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-md">
        <div className="h-12 w-12 rounded-lg bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning-border)] mx-auto flex items-center justify-center">
          <Lock className="h-5 w-5" strokeWidth={2} />
        </div>
        <div className="space-y-2">
          <h1 className="text-[20px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
            Share Links Disabled
          </h1>
          <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
            Secret share links have been retired. Professors can sign in with the Professor Login on the sign-in page for read-only access.
          </p>
        </div>
        <div className="pt-1">
          <Link href="/login">
            <Button variant="default" className="w-full sm:w-auto">
              Go to Sign in
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
