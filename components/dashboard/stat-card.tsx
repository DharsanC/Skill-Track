import React from "react";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card
      className={cn(
        "border border-[var(--black)] bg-[var(--white)] transition-colors duration-150",
        onClick && "cursor-pointer hover:border-2"
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-bold text-[var(--black)] uppercase tracking-wider leading-[1.4]">
            {title}
          </span>
          <div className="p-2 rounded-lg border border-[var(--black)] bg-[var(--white)] text-[var(--black)] shrink-0">
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="text-[28px] font-bold leading-[1.2] tracking-tight text-[var(--black)]">
            {value}
          </div>
          {badge && (
            <span className="text-[12px] font-mono font-semibold px-2 py-0.5 rounded-lg bg-[var(--black)] text-[var(--white)]">
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="mt-2 text-[13px] leading-[1.4] text-[var(--black)] line-clamp-1">{subtitle}</p>
        )}

        {progressValue !== undefined && (
          <div className="mt-4">
            <div className="h-2 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] overflow-hidden">
              <div
                className="h-full bg-[var(--black)] transition-all duration-200"
                style={{ width: `${Math.min(100, Math.max(0, progressValue))}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
