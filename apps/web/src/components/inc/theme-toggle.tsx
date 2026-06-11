"use client";

import { useTheme } from "next-themes";
import * as React from "react";
import { flushSync } from "react-dom";
import { FaRegMoon, FaRegSun } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

export function ThemeToggle(props: React.ComponentProps<typeof Button>) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === "dark";

  const toggleTheme = React.useCallback(async () => {
    const newTheme = isDark ? "light" : "dark";

    // Check if View Transitions API is supported
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }

    if (!buttonRef.current) {
      setTheme(newTheme);
      return;
    }

    try {
      await document.startViewTransition(() => {
        flushSync(() => {
          setTheme(newTheme);
        });
      }).ready;

      const { top, left, width, height } = buttonRef.current.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;
      const maxRadius = Math.hypot(
        Math.max(left, window.innerWidth - left),
        Math.max(top, window.innerHeight - top),
      );

      document.documentElement.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
        },
        {
          duration: 400,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } catch {
      // Fallback if animation fails
      setTheme(newTheme);
    }
  }, [isDark, setTheme]);

  if (!mounted) {
    return (
      <Button
        type="button"
        {...props}
        variant="secondary"
        size="icon"
        className={cn("p-5 rounded-full", props.className)}
      >
        <FaRegSun className="size-4.5" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      ref={buttonRef}
      onClick={toggleTheme}
      {...props}
      variant="secondary"
      size="icon"
      className={cn("p-5 rounded-full", props.className)}
    >
      {isDark ? <FaRegSun className="size-4.5 " /> : <FaRegMoon className="size-4.5" />}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
