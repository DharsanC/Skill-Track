import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-[var(--white)] text-[var(--black)] border border-[var(--black)] font-medium",
    secondary: "bg-[var(--white)] text-[var(--black)] border border-[var(--black)] font-medium",
    outline: "bg-[var(--white)] text-[var(--black)] border border-dashed border-[var(--black)] font-medium",
    success: "bg-[var(--black)] text-[var(--white)] border border-[var(--black)] font-semibold",
    warning: "bg-[var(--white)] text-[var(--black)] border-2 border-dashed border-[var(--black)] font-semibold",
    indigo: "bg-[var(--black)] text-[var(--white)] border border-[var(--black)] font-semibold",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg px-2.5 py-1 text-[12px] leading-[1.4] transition-colors duration-150",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
