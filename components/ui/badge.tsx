import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default:
      "bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] font-medium",
    secondary:
      "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-medium",
    outline:
      "bg-transparent text-[var(--text-secondary)] border border-[var(--border-strong)] font-medium",
    success:
      "bg-[var(--status-success-soft)] text-[var(--status-success)] border border-[var(--status-success-border)] font-semibold",
    warning:
      "bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning-border)] font-semibold",
    indigo:
      "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-transparent font-semibold",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md px-2.5 py-0.5 text-[12px] leading-[1.4] transition-colors duration-150",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
