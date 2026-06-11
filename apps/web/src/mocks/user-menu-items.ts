import type { IconType } from "react-icons";
import { BiBell } from "react-icons/bi";
import { FiHelpCircle } from "react-icons/fi";
import { LuLayoutDashboard, LuSettings } from "react-icons/lu";
import { RiUserSettingsLine } from "react-icons/ri";

export interface UserMenuItem {
  href: string;
  icon: IconType;
  label: string;
}

export interface UserMenuGroup {
  group: string;
  items: UserMenuItem[];
}

export const userMenuItems: UserMenuGroup[] = [
  {
    group: "main",
    items: [
      { href: "/panel", icon: LuLayoutDashboard, label: "Dashboard" },
      { href: "/panel/settings", icon: LuSettings, label: "Settings" },
      { href: "/panel/profile", icon: RiUserSettingsLine, label: "Profile" },
    ],
  },
  {
    group: "secondary",
    items: [
      // { href: "/panel/billing", icon: CreditCard, label: "Billing" },
      { href: "/panel/notifications", icon: BiBell, label: "Notifications" },
      { href: "/panel/support", icon: FiHelpCircle, label: "Help & Support" },
    ],
  },
];
