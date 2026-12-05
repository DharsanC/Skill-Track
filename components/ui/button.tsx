import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive" | "subtle";
  size?: "default" | "sm" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", isLoading, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-md text-[14px] leading-none font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 select-none";

    const variants = {
      default:
        "bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] border border-transparent shadow-sm hover:bg-[var(--accent-primary-hover)]",
      secondary:
        "bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)] hover:border-[var(--border-strong)]",
      outline:
        "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-sm hover:bg-[var(--bg-subtle)]",
      ghost:
        "bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
      destructive:
        "bg-[var(--status-danger-soft)] text-[var(--status-danger)] border border-[var(--status-danger-border)] hover:bg-[var(--status-danger)] hover:text-white",
      subtle:
        "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-transparent hover:border-[var(--accent-primary)]",
    };

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-8 px-3 text-[13px]",
      lg: "h-11 px-5 text-[15px]",
      icon: "h-11 w-11 md:h-9 md:w-9",
    };

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="32" strokeDashoffset="12" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
