import React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  progressValue?: number;
  badge?: string;
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  progressValue,
  badge,
  onClick,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "border-t-2 border-[var(--black)] pt-4 pb-2 bg-[var(--white)] text-[var(--black)]",
        onClick && "cursor-pointer hover:underline"
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold text-[var(--black)] uppercase tracking-wider leading-[1.4]">
          {title}
        </span>
        <Icon className="h-4 w-4 text-[var(--black)] shrink-0" strokeWidth={1.75} />
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="text-[32px] sm:text-[40px] font-bold leading-[1.1] tracking-tight text-[var(--black)]">
          {value}
        </div>
        {badge && (
          <span className="text-[12px] font-mono font-bold px-2 py-0.5 rounded-lg bg-[var(--black)] text-[var(--white)]">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-[14px] leading-[1.4] text-[var(--black)]">{subtitle}</p>
      )}

      {progressValue !== undefined && (
        <div className="mt-3">
          <div className="h-2 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] overflow-hidden">
            <div
              className="h-full bg-[var(--black)] transition-all duration-200"
              style={{ width: `${Math.min(100, Math.max(0, progressValue))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
