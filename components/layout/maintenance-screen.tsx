"use client";

import React from "react";
import Link from "next/link";
import { Wrench, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAINTENANCE_TITLE, MAINTENANCE_MESSAGE } from "@/lib/dev-mode-client";

interface MaintenanceScreenProps {
  backHref?: string;
  backLabel?: string;
}

export function MaintenanceScreen({
  backHref,
  backLabel = "Return to Sign in",
}: MaintenanceScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-canvas)] bg-blueprint-grid text-[var(--text-primary)]">
      <div className="max-w-md w-full text-center space-y-5 p-6 sm:p-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-md">
        <div className="h-12 w-12 rounded-lg bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning-border)] mx-auto flex items-center justify-center">
          <Wrench className="h-5 w-5" strokeWidth={2} />
        </div>
        <div className="space-y-2">
          <h1 className="text-[20px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
            {MAINTENANCE_TITLE}
          </h1>
          <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
            {MAINTENANCE_MESSAGE}
          </p>
        </div>
        {backHref && (
          <div className="pt-1">
            <Link href={backHref} className="w-full block">
              <Button type="button" variant="ghost" className="w-full min-h-[44px]">
                <ArrowLeft className="mr-2 h-4 w-4" strokeWidth={1.75} />
                {backLabel}
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
