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
} from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav({ isReadOnly = false, shareToken }: { isReadOnly?: boolean; shareToken?: string }) {
  const pathname = usePathname();
  const basePath = isReadOnly && shareToken ? `/share/${shareToken}` : "";

  const navItems = [
    { title: "Dashboard", href: isReadOnly ? `${basePath}` : "/dashboard", icon: LayoutDashboard },
    { title: "Calendar", href: isReadOnly ? `${basePath}/calendar` : "/calendar", icon: CalendarDays },
    { title: "Progress", href: isReadOnly ? `${basePath}/progress` : "/progress", icon: LineChart },
    { title: "Skills", href: isReadOnly ? `${basePath}/skills` : "/skills", icon: Sparkles },
    { title: "Submit", href: isReadOnly ? `${basePath}/submit` : "/submit", icon: Send },
    { title: "Profile", href: isReadOnly ? `${basePath}/profile` : "/profile", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border shadow-lg pb-[env(safe-area-inset-bottom)]"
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
                "snap-start shrink-0 min-h-[44px] min-w-[72px] flex-1 flex flex-col items-center justify-center px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                  : "text-muted-foreground hover:bg-surface-alt hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 mb-1 shrink-0" />
              <span className="whitespace-nowrap leading-none">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
