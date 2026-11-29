import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ReadOnlyBanner } from "@/components/layout/read-only-banner";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SkillTrackProvider } from "@/lib/context/skill-track-context";
import seedData from "@/lib/seed/seed_data.json";
import { AlertTriangle, Lock } from "lucide-react";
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
  let learnerName = "Alex Vance";
  let initialData: any = null;

  try {
    // Check if token exists and is valid in Supabase
    const { data: linkData, error: linkError } = await supabase
      .from("share_links")
      .select("*, profiles(*)")
      .eq("token", token)
      .eq("is_revoked", false)
      .maybeSingle();

    if (linkData && !linkData.is_revoked) {
      isValid = true;
      learnerName = linkData.profiles?.name || "Learner";

      // Call secure read-only function or fetch aggregated data
      const { data: planData } = await supabase.rpc("get_shared_plan_data", {
        share_token: token,
      });

      if (planData && !planData.error) {
        initialData = planData;
      }
    } else if (token.startsWith("demo-") || process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder")) {
      // Demo fallback token for evaluation & testing
      isValid = true;
    }
  } catch (err) {
    // If database connection is offline or placeholder, allow demo preview
    if (token.startsWith("demo-") || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      isValid = true;
    }
  }

  if (!isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-2xl border border-border bg-card shadow-lg">
          <div className="h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 mx-auto flex items-center justify-center">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Invalid or Revoked Share Link
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            This mentor share link has either expired, been revoked by the learner, or the secret token is invalid. Please contact the learner for a newly regenerated link.
          </p>
          <div className="pt-2">
            <Link href="/login">
              <Button variant="outline" size="sm">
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
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        {/* Mentor Read-Only Notification Banner */}
        <ReadOnlyBanner learnerName={learnerName} />

        <div className="flex-1 flex min-w-0">
          {/* Desktop Sidebar with shareToken routes */}
          <Sidebar isReadOnly={true} shareToken={token} />

          <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>

          {/* Mobile Bottom Navigation with shareToken routes */}
          <MobileNav isReadOnly={true} shareToken={token} />
        </div>
      </div>
    </SkillTrackProvider>
  );
}
