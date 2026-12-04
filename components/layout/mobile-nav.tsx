"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  LineChart,
  Sparkles,
  Send,
  User,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSkillTrack } from "@/lib/context/skill-track-context";

export function MobileNav({ isReadOnly = false, shareToken }: { isReadOnly?: boolean; shareToken?: string }) {
  const pathname = usePathname();
  const { isProfessor } = useSkillTrack();
  const basePath = isReadOnly && shareToken ? `/share/${shareToken}` : "";

  const navItems = [
    { title: "Dashboard", href: isReadOnly ? `${basePath}` : "/dashboard", icon: LayoutDashboard },
    { title: "Calendar", href: isReadOnly ? `${basePath}/calendar` : "/calendar", icon: CalendarDays },
    { title: "Progress", href: isReadOnly ? `${basePath}/progress` : "/progress", icon: LineChart },
    { title: "Skills", href: isReadOnly ? `${basePath}/skills` : "/skills", icon: Sparkles },
    { title: "Submit", href: isReadOnly ? `${basePath}/submit` : "/submit", icon: Send },
    { title: "Profile", href: isReadOnly ? `${basePath}/profile` : "/profile", icon: User },
    { title: "Settings", href: "/settings", icon: Settings },
  ].filter((item) => {
    if (isProfessor && (item.title === "Skills" || item.title === "Profile" || item.title === "Settings")) {
      return false;
    }
    if (isReadOnly && item.title === "Settings") {
      return false;
    }
    return true;
  });

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-center overflow-x-auto no-scrollbar snap-x snap-mandatory px-2 py-1.5 gap-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "snap-start shrink-0 min-h-[48px] min-w-[64px] flex-1 flex flex-col items-center justify-center px-2.5 py-1.5 rounded-md text-[11px] leading-[1.2] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]",
                isActive
                  ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-semibold"
                  : "text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className="h-4 w-4 mb-1 shrink-0" strokeWidth={isActive ? 2 : 1.75} />
              <span className="whitespace-nowrap">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
