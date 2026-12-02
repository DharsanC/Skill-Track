import * as React from "react";
import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  indicatorClassName?: string;
}

export function Progress({ value, className, indicatorClassName, ...props }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "relative h-3 w-full overflow-hidden rounded-lg border border-[var(--black)] bg-[var(--white)]",
        className
      )}
      {...props}
    >
      <div
        className={cn("h-full bg-[var(--black)] transition-all duration-200", indicatorClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
