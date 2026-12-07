import {
  CalendarCheck,
  BellRing,
  LayoutDashboard,
  Settings,
  Receipt,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  desktopOnly?: boolean;
  roles?: string[];
}

export function itemsFor(role: string, mobile = false): NavItem[] {
  return navItems.filter((n) => (!n.roles || n.roles.includes(role)) && !(mobile && n.desktopOnly));
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/fees", label: "Fees", icon: Wallet, roles: ["owner", "reception"] },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ["owner", "reception"] },
  { href: "/reminders", label: "Reminders", icon: BellRing, desktopOnly: true, roles: ["owner", "reception"] },
  { href: "/expenses", label: "Expenses", icon: Receipt, roles: ["owner"] },
  { href: "/staff", label: "Staff", icon: UserCog },
  { href: "/settings", label: "Settings", icon: Settings, desktopOnly: true, roles: ["owner"] },
];
