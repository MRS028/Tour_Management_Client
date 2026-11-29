import {
  BarChart3,
  BedDouble,
  Bus,
  CalendarCheck,
  Compass,
  CreditCard,
  History,
  IdCard,
  Inbox,
  TicketPercent,
  LayoutDashboard,
  MapPinned,
  Settings,
  Star,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;
  /** page uses sample data (no backend API yet) */
  demo?: boolean;
  /** hidden from regular admins */
  superAdminOnly?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const DASHBOARD_BASE = "/admin";

export const navGroups: NavGroup[] = [
  {
    label: "General",
    items: [
      { title: "Overview", url: DASHBOARD_BASE, icon: LayoutDashboard },
      { title: "Tours & Packages", url: `${DASHBOARD_BASE}/tours`, icon: Compass },
      { title: "Destinations", url: `${DASHBOARD_BASE}/destinations`, icon: MapPinned },
      { title: "Bookings", url: `${DASHBOARD_BASE}/bookings`, icon: CalendarCheck },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Users", url: `${DASHBOARD_BASE}/customers`, icon: Users },
      { title: "Tour Guides", url: `${DASHBOARD_BASE}/guides`, icon: UserRound },
      { title: "ID verification", url: `${DASHBOARD_BASE}/verifications`, icon: IdCard },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Transportation", url: `${DASHBOARD_BASE}/transportation`, icon: Bus },
      { title: "Hotels & stays", url: `${DASHBOARD_BASE}/hotels`, icon: BedDouble },
      { title: "Payments", url: `${DASHBOARD_BASE}/payments`, icon: CreditCard },
      { title: "Reviews", url: `${DASHBOARD_BASE}/reviews`, icon: Star },
      { title: "Inbox", url: `${DASHBOARD_BASE}/inbox`, icon: Inbox },
      { title: "Offers", url: `${DASHBOARD_BASE}/offers`, icon: TicketPercent },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Reports", url: `${DASHBOARD_BASE}/reports`, icon: BarChart3 },
      { title: "Activity log", url: `${DASHBOARD_BASE}/activity`, icon: History, superAdminOnly: true },
      { title: "Settings", url: `${DASHBOARD_BASE}/settings`, icon: Settings },
    ],
  },
];

export const allNavItems = navGroups.flatMap((group) => group.items);

/** Finds the nav item that owns a pathname (longest matching url wins). */
export function findNavItem(pathname: string): NavItem | undefined {
  return [...allNavItems]
    .sort((a, b) => b.url.length - a.url.length)
    .find((item) =>
      item.url === DASHBOARD_BASE
        ? pathname === DASHBOARD_BASE || pathname === `${DASHBOARD_BASE}/`
        : pathname === item.url || pathname.startsWith(`${item.url}/`),
    );
}
