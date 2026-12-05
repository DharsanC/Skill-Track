"use client";

import React from "react";
import { SkillTrackProvider, useSkillTrack } from "@/lib/context/skill-track-context";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MaintenanceScreen } from "@/components/layout/maintenance-screen";

function LearnerShell({ children }: { children: React.ReactNode }) {
  const { isProfessor, professorBlocked } = useSkillTrack();

  if (isProfessor && professorBlocked) {
    return (
      <MaintenanceScreen
        backHref="/login"
        backLabel="Return to Sign in"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-hidden">
      {/* Fixed Desktop Icon-Rail Sidebar */}
      <Sidebar />

      {/* Main Content Area offset by collapsed rail width (72px) */}
      <div className="flex flex-col min-w-0 md:pl-[72px] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile & Tablet Bottom Navigation */}
      <MobileNav />
    </div>
  );
}

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SkillTrackProvider>
      <LearnerShell>{children}</LearnerShell>
    </SkillTrackProvider>
  );
}
