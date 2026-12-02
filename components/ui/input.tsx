import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-lg border border-[var(--black)] bg-[var(--white)] px-4 py-2 text-[16px] leading-[1.4] text-[var(--black)] transition-all duration-150 file:border-0 file:bg-[var(--white)] file:text-[14px] file:font-semibold placeholder:text-[var(--black)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--black)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--white)] disabled:cursor-not-allowed disabled:border-dashed disabled:line-through",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
