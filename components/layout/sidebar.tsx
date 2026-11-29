"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  LineChart,
  Sparkles,
  FileCheck2,
  Send,
  User,
  Compass,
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

  // Calculate quick badge indicators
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
      title: "Evidence",
      href: isReadOnly ? `${basePath}/evidence` : "/evidence",
      icon: FileCheck2,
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
    <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card/60 backdrop-blur-xl h-screen sticky top-0 shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-border/80">
        <Link href={isReadOnly ? `${basePath}` : "/dashboard"} className="flex items-center space-x-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-foreground flex items-center">
              Skill Track
            </span>
            <span className="text-[10px] text-muted-foreground block -mt-1 font-mono uppercase tracking-wider">
              AI Engineer Journey
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
          Roadmap & Execution
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm shadow-indigo-500/10"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span>{item.title}</span>
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "text-[10px] font-mono rounded px-1.5 py-0.5 transition-colors",
                    isActive
                      ? "bg-white/20 text-white font-medium"
                      : "bg-muted text-muted-foreground group-hover:bg-card"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info / Mode tag */}
      <div className="p-4 border-t border-border/80">
        <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground">12-Week Roadmap</span>
            <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
              v1.0 Seed
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">
            Verbatim curriculum extracted from official AI Engineer Plan.
          </p>
        </div>
      </div>
    </aside>
  );
}
