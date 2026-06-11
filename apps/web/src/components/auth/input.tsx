"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from "react";
import { Input as InputAlt } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string | ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type = "text", id, ...props }, ref) => {
    const inputId = useId();

    return (
      <div className="space-y-2">
        {label && (
          <label htmlFor={id || inputId} className="block text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <InputAlt
          type={type}
          id={id || inputId}
          ref={ref}
          className={cn(
            "h-10",
            error && "border-destructive focus:ring-destructive/50 focus:border-destructive",
            className,
          )}
          {...props}
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";
