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
  icon: React.ComponentType<{ className?: string }>;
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
      badge: `${totalDaysCompleted}/84`,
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
      badge: submission?.status === "submitted" ? "Done" : "Draft",
    },
    {
      title: "Profile",
      href: isReadOnly ? `${basePath}/profile` : "/profile",
      icon: User,
    },
  ];

  return (
    <aside className="hidden md:flex w-64 flex-col border-r border-border bg-surface h-screen sticky top-0 shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link
          href={isReadOnly ? `${basePath}` : "/dashboard"}
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <span className="text-base font-semibold tracking-tight text-foreground block leading-tight">
              Skill Track
            </span>
            <span className="text-[11px] text-muted-foreground block font-medium uppercase tracking-wider">
              AI Engineer Journey
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Primary Navigation" className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
          Roadmap &amp; Execution
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-text-secondary hover:bg-surface-alt hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors duration-200",
                    isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "text-[11px] font-mono rounded-md px-1.5 py-0.5 transition-colors duration-200",
                    isActive
                      ? "bg-surface-alt/20 text-primary-foreground border border-border/30 font-semibold"
                      : "bg-surface-alt text-text-secondary"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-border">
        <div className="rounded-lg bg-surface-alt/60 p-3 border border-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">12-Week Roadmap</span>
            <span className="text-[11px] font-mono text-text-secondary font-medium bg-surface px-1.5 py-0.5 rounded border border-border">
              v1.0 Seed
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
            Verbatim curriculum extracted from official AI Engineer Plan.
          </p>
        </div>
      </div>
    </aside>
  );
}
