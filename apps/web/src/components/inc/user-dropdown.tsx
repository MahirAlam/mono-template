"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { IconType } from "react-icons";
import { BiChevronRight, BiLogOut } from "react-icons/bi";
import { FaUser, FaUserShield } from "react-icons/fa";
import { IoShieldHalf } from "react-icons/io5";
import { LuCrown } from "react-icons/lu";
import { signOut } from "@/lib/auth-client";
import { toast } from "@/lib/toasts";
import { cn } from "@/lib/utils";
import { userMenuItems } from "@/mocks/user-menu-items";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Loading } from "../ui/Loading";

interface UserDropdownProps {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    image?: string | null;
  };
}

const roleBadgeConfig: Record<string, { label: string; icon: IconType; className: string }> = {
  ADMIN: {
    label: "Admin",
    icon: LuCrown,
    className: "bg-warning-muted text-warning-muted-foreground border-warning-border",
  },
  MODERATOR: {
    label: "Moderator",
    icon: FaUserShield,
    className: "bg-info-muted text-info-muted-foreground border-info-border",
  },
  USER: {
    label: "User",
    icon: FaUser,
    className: "bg-default-muted text-default-muted-foreground border-default-border",
  },
};

export function UserDropdown({ user }: UserDropdownProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.[0]?.toUpperCase() || "U";

  const roleConfig = roleBadgeConfig[user.role] || roleBadgeConfig.USER;
  const RoleIcon = roleConfig?.icon || IoShieldHalf;

  const handleLogout = async () => {
    setIsPending(true);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth-storage");
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
      }
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            router.push("/");
            router.refresh();
          },
          onError: (error) => {
            console.error("Logout error:", error);
            toast.error("Logout failed");
            setIsPending(false);
          },
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed");
      setIsPending(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        nativeButton={false}
        render={(props) => (
          <button
            type="button"
            className={cn(
              "relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              props,
            )}
            {...props}
          >
            <Avatar className="size-8 ring-2 ring-border">
              {user.image && (
                <AvatarImage
                  src={user.image}
                  alt={user.name || user.email}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-px -right-px size-2 rounded-full bg-success ring-[1.5px] ring-background" />
          </button>
        )}
      />

      <DropdownMenuContent className="w-64 p-0 overflow-hidden" align="end" sideOffset={6}>
        {/* Header */}
        <div className="px-3 py-3 border-b border-border bg-muted/40">
          <div className="flex items-start gap-2.5">
            <Avatar className="size-9 ring-1 ring-border shrink-0">
              {user.image && (
                <AvatarImage
                  src={user.image}
                  alt={user.name || user.email}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-medium text-foreground truncate">
                  {user.name || "User"}
                </p>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-0.5 px-1 py-px rounded text-[10px] font-medium border leading-tight",
                    roleConfig?.className,
                  )}
                >
                  <RoleIcon className="size-2.5" />
                  {roleConfig?.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              <div className="flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" />
                <span className="text-[10px] text-success font-medium">Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="p-1">
          {userMenuItems.map((group, groupIndex) => (
            <div key={group.group}>
              {groupIndex > 0 && <DropdownMenuSeparator className="my-1" />}
              <DropdownMenuGroup>
                {group.items.map((item) => (
                  <DropdownMenuItem key={item.href} nativeButton={false}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between w-full gap-2 px-2 py-1.5 rounded-md cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <item.icon className="size-4 text-muted-foreground" />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <BiChevronRight className="size-5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </div>
          ))}
        </div>

        {/* Logout */}
        <div className="p-1 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={isPending}
            className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-error hover:text-error hover:bg-error-muted font-normal"
          >
            {isPending ? <Loading className="size-4" /> : <BiLogOut className="size-4" />}
            <span className="text-sm">{isPending ? "Logging out..." : "Log out"}</span>
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
