"use client";

import { cn } from "@/lib/utils";
import { Button as ButtonAlt } from "../ui/button";
import { Loading } from "../ui/Loading";

interface ButtonProps extends React.ComponentProps<typeof ButtonAlt> {
  loading?: boolean;
}

export const Button = ({ className, loading, disabled, children, ...props }: ButtonProps) => {
  const baseStyles = "w-full px-6 py-5 font-semibold transition-all duration-200";

  return (
    <ButtonAlt disabled={loading || disabled} className={cn(baseStyles, className)} {...props}>
      {loading && <Loading className="size-5" />}
      {children}
    </ButtonAlt>
  );
};

Button.displayName = "Button";
