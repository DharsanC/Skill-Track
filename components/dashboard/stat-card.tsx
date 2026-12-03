import React from "react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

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
        "rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm transition-colors duration-150",
        onClick && "cursor-pointer hover:border-[var(--border-strong)]"
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider leading-none">
          {title}
        </span>
        <div className="h-7 w-7 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="text-[28px] sm:text-[32px] font-bold leading-[1.1] tracking-tight tabular-nums text-[var(--text-primary)]">
          {value}
        </div>
        {badge && (
          <span className="text-[11px] font-mono tabular-nums font-semibold px-2 py-0.5 rounded bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-[13px] leading-[1.4] text-[var(--text-secondary)]">{subtitle}</p>
      )}

      {progressValue !== undefined && (
        <div className="mt-3">
          <Progress value={progressValue} className="h-1.5" />
        </div>
      )}
    </div>
  );
}
