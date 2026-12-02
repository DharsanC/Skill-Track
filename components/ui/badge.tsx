import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "indigo";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-surface-alt text-foreground border-border",
    secondary: "bg-surface-alt text-text-secondary border-transparent",
    outline: "bg-transparent text-muted-foreground border-border",
    success: "bg-primary text-primary-foreground border-primary font-semibold",
    warning: "bg-surface-alt text-foreground border-border-strong border-dashed",
    indigo: "bg-surface-alt text-foreground border-border-strong font-semibold",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors duration-200",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
