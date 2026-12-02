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
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSkillTrack } from "@/lib/context/skill-track-context";

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: string;
}

export function Sidebar({ isReadOnly = false, shareToken }: { isReadOnly?: boolean; shareToken?: string }) {
  const pathname = usePathname();
  const { weeks, skills, submission } = useSkillTrack();

  const basePath = isReadOnly && shareToken ? `/share/${shareToken}` : "";

  const totalDaysCompleted = weeks.reduce(
    (acc, w) => acc + (w.days || []).filter((d) => d.is_completed).length,
    0
  );

  const navItems: NavItem[] = [
    {
      title: "Dashboard",
      href: isReadOnly ? `${basePath}` : "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Calendar",
      href: isReadOnly ? `${basePath}/calendar` : "/calendar",
      icon: CalendarDays,
      badge: weeks.length > 0 ? `${totalDaysCompleted}/84` : undefined,
    },
    {
      title: "Progress",
      href: isReadOnly ? `${basePath}/progress` : "/progress",
      icon: LineChart,
    },
    {
      title: "Skills",
      href: isReadOnly ? `${basePath}/skills` : "/skills",
      icon: Sparkles,
      badge: skills.length > 0 ? `${skills.length}` : undefined,
    },
    {
      title: "Submit",
      href: isReadOnly ? `${basePath}/submit` : "/submit",
      icon: Send,
      badge: submission ? (submission.status === "submitted" ? "Done" : "Draft") : undefined,
    },
    {
      title: "Profile",
      href: isReadOnly ? `${basePath}/profile` : "/profile",
      icon: User,
    },
  ];

  return (
    <aside className="hidden md:flex w-64 flex-col border-r-2 border-[var(--black)] bg-[var(--white)] h-screen sticky top-0 shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-[var(--black)]">
        <Link
          href={isReadOnly ? `${basePath}` : "/dashboard"}
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
        >
          <div className="h-8 w-8 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4" strokeWidth={2} />
          </div>
          <div>
            <span className="text-[16px] font-bold tracking-tight text-[var(--black)] block leading-[1.2]">
              Skill Track
            </span>
            <span className="text-[12px] text-[var(--black)] block font-medium leading-[1.4]">
              12-Week AI Plan
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary Navigation" className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <div className="px-3 pb-2 text-[12px] font-bold text-[var(--black)] uppercase tracking-wider leading-[1.4]">
          Sections
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 min-h-[44px] text-[14px] leading-[1.4] transition-all duration-150 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]",
                isActive
                  ? "bg-[var(--black)] text-[var(--white)] font-semibold border border-[var(--black)]"
                  : "bg-[var(--white)] text-[var(--black)] font-medium border border-transparent hover:border-[var(--black)] hover:underline"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "text-[12px] font-mono rounded-lg px-2 py-0.5 border",
                    isActive
                      ? "bg-[var(--white)] text-[var(--black)] border-[var(--white)] font-semibold"
                      : "bg-[var(--white)] text-[var(--black)] border-[var(--black)]"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--black)]">
        <div className="rounded-lg bg-[var(--white)] p-4 border border-[var(--black)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] font-semibold text-[var(--black)] leading-[1.4]">
              12-Week Roadmap
            </span>
            <span className="text-[12px] font-mono font-semibold text-[var(--black)] border border-[var(--black)] px-2 py-0.5 rounded-lg">
              v1.0
            </span>
          </div>
          <p className="text-[12px] text-[var(--black)] mt-2 leading-[1.4]">
            Structured daily execution and project tracking.
          </p>
        </div>
      </div>
    </aside>
  );
}
