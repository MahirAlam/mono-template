"use client";

import { type PropsWithChildren, useState } from "react";
import type { User } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { PanelNavbar } from "../header/navbar";
import { Sidebar } from "../header/sidebar";

const PanelShell = ({ user, children }: PropsWithChildren<{ user: User }>) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Header */}
      <PanelNavbar sidebarCollapsed={sidebarCollapsed} user={user} />

      {/* Main Content */}
      <main
        className={cn(
          "min-h-screen pt-16 transition-all duration-300",
          sidebarCollapsed ? "md:pl-16" : "md:pl-64",
        )}
      >
        <div className="container mx-auto p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
};

export default PanelShell;
