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
      "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-[16px] leading-[1.4] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)] active:translate-y-px disabled:pointer-events-none disabled:border-dashed disabled:line-through disabled:font-normal select-none";

    const variants = {
      default:
        "bg-[var(--black)] text-[var(--white)] border-2 border-[var(--black)] hover:bg-[var(--white)] hover:text-[var(--black)]",
      secondary:
        "bg-[var(--white)] text-[var(--black)] border-2 border-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)]",
      outline:
        "bg-[var(--white)] text-[var(--black)] border-2 border-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)]",
      ghost:
        "bg-[var(--white)] text-[var(--black)] border border-transparent hover:border-[var(--black)] hover:underline",
      destructive:
        "bg-[var(--white)] text-[var(--black)] border-2 border-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)]",
      subtle:
        "bg-[var(--white)] text-[var(--black)] border border-[var(--black)] hover:bg-[var(--black)] hover:text-[var(--white)]",
    };

    const sizes = {
      default: "min-h-[44px] h-11 px-4 py-2",
      sm: "min-h-[44px] px-4 py-2 text-[14px]",
      lg: "min-h-[48px] h-12 px-6 text-[16px]",
      icon: "min-h-[44px] min-w-[44px] h-11 w-11",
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
