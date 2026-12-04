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
  const { weeks, skills, submission, isProfessor } = useSkillTrack();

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
    {
      title: "Settings",
      href: "/settings",
      icon: Settings,
    },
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
    <aside
      aria-label="Primary Sidebar"
      className="group/sidebar hidden md:flex flex-col fixed top-0 left-0 h-screen z-40 w-[72px] hover:w-[236px] focus-within:w-[236px] border-r border-[var(--border-subtle)] bg-[var(--bg-rail)] overflow-hidden transition-[width] duration-200 ease-out"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 border-b border-[var(--border-subtle)] shrink-0">
        <Link
          href={isReadOnly ? `${basePath}` : "/dashboard"}
          aria-label="Skill Track Home"
          title="Skill Track"
          className="flex items-center gap-3 rounded-md min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-rail)]"
        >
          <div className="h-9 w-9 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shadow-sm flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4" strokeWidth={2} />
          </div>
          <div className="hidden group-hover/sidebar:block group-focus-within/sidebar:block whitespace-nowrap">
            <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] block leading-[1.2]">
              Skill Track
            </span>
            <span className="text-[11px] font-mono text-[var(--text-muted)] block leading-[1.3]">
              12-Week AI Plan
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary Navigation" className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.title}
              aria-label={item.title}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center justify-between rounded-md px-3 min-h-[42px] text-[14px] leading-[1.4] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-rail)]",
                isActive
                  ? "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-semibold shadow-sm"
                  : "text-[var(--text-secondary)] font-medium hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              )}
            >
              <div className="flex items-center min-w-0">
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2 : 1.75} />
                <span className="hidden group-hover/sidebar:inline group-focus-within/sidebar:inline ml-3 whitespace-nowrap">
                  {item.title}
                </span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "hidden group-hover/sidebar:inline-flex group-focus-within/sidebar:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono tabular-nums",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Roadmap Progress Hint */}
      <div className="px-3 py-4 border-t border-[var(--border-subtle)] shrink-0">
        <div className="flex items-center justify-center group-hover/sidebar:justify-between group-focus-within/sidebar:justify-between px-2">
          <span className="text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
            <span className="group-hover/sidebar:hidden group-focus-within/sidebar:hidden">
              {totalDaysCompleted}d
            </span>
            <span className="hidden group-hover/sidebar:inline group-focus-within/sidebar:inline">
              {totalDaysCompleted} / 84 days
            </span>
          </span>
          <span className="hidden group-hover/sidebar:inline group-focus-within/sidebar:inline text-[11px] font-mono tabular-nums font-semibold text-[var(--accent-primary)]">
            {Math.round((totalDaysCompleted / 84) * 100)}%
          </span>
        </div>
      </div>
    </aside>
  );
}
