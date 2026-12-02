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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--white)] border-t-2 border-[var(--black)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-center overflow-x-auto no-scrollbar snap-x snap-mandatory px-3 py-2 gap-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "snap-start shrink-0 min-h-[48px] min-w-[76px] flex-1 flex flex-col items-center justify-center px-3 py-2 rounded-lg text-[12px] leading-[1.2] transition-colors duration-150 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)]",
                isActive
                  ? "bg-[var(--black)] text-[var(--white)] font-semibold border border-[var(--black)]"
                  : "bg-[var(--white)] text-[var(--black)] font-medium border border-transparent hover:border-[var(--black)]"
              )}
            >
              <Icon className="h-4 w-4 mb-1 shrink-0" strokeWidth={1.75} />
              <span className="whitespace-nowrap">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
