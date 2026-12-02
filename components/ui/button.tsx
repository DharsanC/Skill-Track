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
      "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 select-none";

    const variants = {
      default:
        "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:scale-[0.99]",
      secondary:
        "bg-surface-alt text-foreground border border-border shadow-sm hover:border-border-strong",
      outline:
        "border border-border bg-surface text-foreground hover:bg-surface-alt hover:border-border-strong",
      ghost:
        "text-muted-foreground hover:bg-surface-alt hover:text-foreground",
      destructive:
        "border border-border-strong bg-surface-alt text-foreground hover:bg-primary hover:text-primary-foreground",
      subtle:
        "bg-surface-alt/70 text-foreground hover:bg-surface-alt",
    };

    const sizes = {
      default: "min-h-[44px] sm:min-h-0 sm:h-10 px-4 py-2",
      sm: "min-h-[40px] sm:min-h-0 sm:h-8 rounded-lg px-3 text-xs",
      lg: "h-11 rounded-lg px-6 text-base",
      icon: "min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-9 sm:w-9",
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
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
