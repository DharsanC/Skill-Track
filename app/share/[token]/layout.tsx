import React from "react";
import { createClient } from "@/lib/supabase/server";
import { ReadOnlyBanner } from "@/components/layout/read-only-banner";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SkillTrackProvider } from "@/lib/context/skill-track-context";
import { Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ShareLayoutProps {
  children: React.ReactNode;
  params: Promise<{ token: string }>;
}

export default async function ShareLayout({ children, params }: ShareLayoutProps) {
  const { token } = await params;
  const supabase = await createClient();

  let isValid = false;
  let learnerName = "";
  let initialData: any = null;

  try {
    const { data: linkData } = await supabase
      .from("share_links")
      .select("*, profiles(*)")
      .eq("token", token)
      .eq("is_revoked", false)
      .maybeSingle();

    if (linkData && !linkData.is_revoked) {
      isValid = true;
      learnerName = linkData.profiles?.name || "";

      const { data: planData } = await supabase.rpc("get_shared_plan_data", {
        share_token: token,
      });

      if (planData && !planData.error) {
        initialData = planData;
      }
    }
  } catch (err) {
    console.error("Failed to validate share link:", err);
  }

  if (!isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--bg-canvas)] bg-blueprint-grid text-[var(--text-primary)]">
        <div className="max-w-md w-full text-center space-y-5 p-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-md">
          <div className="h-12 w-12 rounded-lg bg-[var(--status-danger-soft)] text-[var(--status-danger)] border border-[var(--status-danger-border)] mx-auto flex items-center justify-center">
            <Lock className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="space-y-2">
            <h1 className="text-[20px] font-bold leading-[1.3] tracking-tight text-[var(--text-primary)]">
              Invalid or Revoked Share Link
            </h1>
            <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              This mentor share link has expired, been revoked by the learner, or is invalid. Contact the learner for a new link.
            </p>
          </div>
          <div className="pt-1">
            <Link href="/login">
              <Button variant="outline" className="w-full sm:w-auto">
                Return to Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <SkillTrackProvider initialData={initialData} isReadOnly={true}>
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
        <ReadOnlyBanner learnerName={learnerName} />

        <div className="flex-1 flex flex-col min-w-0 md:pl-[72px] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <Sidebar isReadOnly={true} shareToken={token} />

          <main className="flex-1">{children}</main>

          <MobileNav isReadOnly={true} shareToken={token} />
        </div>
      </div>
    </SkillTrackProvider>
  );
}
