import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass?: string;
  progressValue?: number;
  badge?: string;
  onClick?: () => void;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  colorClass = "text-foreground bg-surface-alt border-border",
  progressValue,
  badge,
  onClick,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "transition-all duration-200 border-border bg-card hover:border-border-strong",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </span>
          <div className={cn("p-2 rounded-lg border shrink-0", colorClass)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="text-2xl font-bold tracking-tight text-foreground">{value}</div>
          {badge && (
            <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-surface-alt text-text-secondary border border-border">
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-1">{subtitle}</p>
        )}

        {progressValue !== undefined && (
          <div className="mt-3">
            <div className="h-1.5 w-full bg-surface-alt rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, progressValue))}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
