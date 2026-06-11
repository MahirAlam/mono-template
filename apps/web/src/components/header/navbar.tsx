"use client";

import { ThemeToggle } from "@/components/inc/theme-toggle";
import type { User } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { UserDropdown } from "../inc/user-dropdown";
import { MobileSidebar } from "./sidebar-mobile";

interface PanelNavbarProps {
  sidebarCollapsed: boolean;
  user?: User | null;
}

export function PanelNavbar({ sidebarCollapsed, user }: PanelNavbarProps) {
  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 px-4 md:px-6 transition-all duration-300",
        sidebarCollapsed ? "left-0 md:left-16" : "left-0 md:left-64",
      )}
    >
      <div className="flex items-center gap-4">
        <MobileSidebar />
      </div>

      <div className="flex items-center gap-2">
        {/* Language Selector */}
        {/* <LanguageSelector /> */}

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications */}
        {/* <NotificationsDropdown /> */}

        {/* User Menu */}
        {user ? <UserDropdown user={user} /> : null}
      </div>
    </header>
  );
}
