import type { Role } from "@repo/types";
import type { IconType } from "react-icons";
import { BiBell } from "react-icons/bi";
import { FiHelpCircle } from "react-icons/fi";
import { LuLayoutDashboard, LuSettings } from "react-icons/lu";
import { RiUserSettingsLine } from "react-icons/ri";

export interface SubMenuItem {
  icon: IconType;
  label: string;
  href: string;
}

export interface MenuItem {
  icon: IconType;
  label: string;
  href: string;
  roles?: Role[];
  badge?: string;
  subItems?: SubMenuItem[];
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
}

export const menuItems: MenuSection[] = [
  {
    title: "Main",
    items: [
      {
        icon: LuLayoutDashboard,
        label: "Dashboard",
        href: "/panel",
        roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      },
      {
        icon: RiUserSettingsLine,
        label: "Profile",
        href: "/panel/profile",
        roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      },
      {
        icon: BiBell,
        label: "Notifications",
        href: "/panel/notifications",
        roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      },
      // {
      //   icon: CreditCard,
      //   label: "Billing",
      //   href: "/panel/billing",
      //   roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      // },
      // {
      //   icon: BarChart3,
      //   label: "Usage",
      //   href: "/panel/usage",
      //   roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      // },
      // {
      //   icon: Ticket,
      //   label: "Tickets",
      //   href: "/panel/tickets",
      //   roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      // },
      {
        icon: LuSettings,
        label: "Settings",
        href: "/panel/settings",
        roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      },
    ],
  },
  // {
  //   title: "Admin",
  //   items: [
  //     {
  //       icon: Image,
  //       label: "Media",
  //       href: "/panel/media",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //     },
  //     {
  //       icon: Users,
  //       label: "Users",
  //       href: "/panel/users",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //     },
  //     {
  //       icon: UserCircle,
  //       label: "Customers",
  //       href: "/panel/customers",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //     },
  //     {
  //       icon: ShoppingCart,
  //       label: "Orders",
  //       href: "/panel/orders",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //     },
  //     {
  //       icon: CreditCard,
  //       label: "Subscriptions",
  //       href: "/panel/subscriptions",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //     },
  //     {
  //       icon: FileText,
  //       label: "Reports",
  //       href: "/panel/reports",
  //       roles: ["ADMIN", "SUPERADMIN"],
  //       badge: "New",
  //       subItems: [
  //         {
  //           icon: TrendingUp,
  //           label: "Overview",
  //           href: "/panel/reports/overview",
  //         },
  //         {
  //           icon: PieChart,
  //           label: "Analytics",
  //           href: "/panel/reports/analytics",
  //         },
  //         {
  //           icon: Download,
  //           label: "Export",
  //           href: "/panel/reports/export",
  //         },
  //       ],
  //     },
  //   ],
  // },
  {
    title: "Support",
    items: [
      {
        icon: FiHelpCircle,
        label: "Help & Support",
        href: "/panel/support",
        roles: ["USER", "ADMIN", "SUPER_ADMIN"],
      },
    ],
  },
];
