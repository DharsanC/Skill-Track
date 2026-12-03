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
    <aside
      aria-label="Primary Sidebar"
      className="group/sidebar hidden md:flex flex-col fixed top-0 left-0 h-screen z-40 w-[72px] hover:w-[240px] focus-within:w-[240px] border-r border-[var(--black)] bg-[var(--white)] overflow-hidden transition-[width] duration-200"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center px-4 border-b border-[var(--black)] shrink-0">
        <Link
          href={isReadOnly ? `${basePath}` : "/dashboard"}
          aria-label="Skill Track Home"
          title="Skill Track"
          className="flex items-center gap-3 rounded-lg min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]"
        >
          <div className="h-10 w-10 rounded-lg bg-[var(--black)] text-[var(--white)] flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="hidden group-hover/sidebar:block group-focus-within/sidebar:block whitespace-nowrap">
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
      <nav aria-label="Primary Navigation" className="flex-1 px-3 py-6 space-y-2 overflow-y-auto overflow-x-hidden">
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
                "flex items-center justify-between rounded-lg px-3 min-h-[44px] text-[14px] leading-[1.4] transition-colors duration-150 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]",
                isActive
                  ? "bg-[var(--black)] text-[var(--white)] font-semibold"
                  : "bg-[var(--white)] text-[var(--black)] font-medium hover:bg-[var(--black)] hover:text-[var(--white)]"
              )}
            >
              <div className="flex items-center min-w-0">
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="hidden group-hover/sidebar:inline group-focus-within/sidebar:inline whitespace-nowrap ml-3">
                  {item.title}
                </span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "hidden group-hover/sidebar:inline-flex group-focus-within/sidebar:inline-flex text-[12px] font-mono rounded-lg px-2 py-0.5 border shrink-0 ml-2",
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
    </aside>
  );
}
