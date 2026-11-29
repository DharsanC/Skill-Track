"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  LineChart,
  Sparkles,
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
    { title: "Profile", href: isReadOnly ? `${basePath}/profile` : "/profile", icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border px-3 py-2 flex items-center justify-around shadow-lg">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center p-1.5 rounded-lg text-[10px] font-medium transition-colors",
              isActive ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className={cn("h-5 w-5 mb-0.5", isActive && "text-primary")} />
            <span>{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
