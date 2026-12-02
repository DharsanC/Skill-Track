"use client";

import React from "react";
import { SkillTrackProvider } from "@/lib/context/skill-track-context";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SkillTrackProvider>
      <div className="flex min-h-screen bg-[var(--white)] text-[var(--black)] overflow-x-hidden">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileNav />
      </div>
    </SkillTrackProvider>
  );
}
