"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ChevronRight,
  Hospital,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Stethoscope,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  ROLE_LABELS,
  ROLE_NAV_ITEMS,
  ROLE_PORTAL_SUBTITLE,
  ROLE_SECTION_LABEL,
  type NavItem,
} from "@/lib/permissions";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  breadcrumbSection: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

function NavIcon({ icon }: { icon: NavItem["icon"] }) {
  switch (icon) {
    case "calendar":
      return <CalendarDays className="h-4 w-4 shrink-0" />;
    case "queue":
      return <Activity className="h-4 w-4 shrink-0" />;
    case "availability":
      return <Stethoscope className="h-4 w-4 shrink-0" />;
    default:
      return <LayoutDashboard className="h-4 w-4 shrink-0" />;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function AppShell({
  title,
  breadcrumbSection,
  subtitle,
  actions,
  children,
}: AppShellProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const navItems = ROLE_NAV_ITEMS[user.role] ?? [];
  const initials = getInitials(user.name);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F7F9FC] text-[#172B4D]">
      {/* Desktop Collapsible Navy Sidebar (matches Stitch Phase 05) */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col justify-between border-r border-white/15 bg-[#0B1F45] text-white transition-[width] duration-150 lg:flex",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex flex-col gap-4 p-4">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-2 px-1 py-1">
            <Link href="/" className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#155EEF] text-white">
                <Hospital className="h-5 w-5" />
              </span>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold text-white">
                    MediNexus
                  </p>
                  <p className="truncate text-[11px] text-[#EEF0FF]">
                    {ROLE_PORTAL_SUBTITLE[user.role]}
                  </p>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-8 w-8 items-center justify-center rounded text-[#EEF0FF] hover:bg-[#155EEF]/20 hover:text-white lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Role-Specific Navigation */}
          <nav aria-label="Role navigation" className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider text-[#EEF0FF]/80 uppercase">
                {ROLE_SECTION_LABEL[user.role]}
              </span>
            )}
            {navItems.map((item) => {
              const baseHref = item.href.split("?")[0];
              const isActive = pathname === baseHref && item.href === baseHref;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-[#155EEF] text-white"
                      : "text-[#EEF0FF] hover:bg-[#155EEF]/20 hover:text-white",
                    collapsed && "justify-center"
                  )}
                >
                  <NavIcon icon={item.icon} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Scope & Sign Out */}
        <div className="space-y-2 border-t border-white/15 p-4">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-lg bg-[#155EEF]/15 px-2.5 py-2",
              collapsed && "justify-center"
            )}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F9D91]" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {ROLE_LABELS[user.role]} Scope
                </p>
                <p className="truncate text-[11px] text-[#EEF0FF]/80">
                  Dhaka Main Branch
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Sign out" : undefined}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border border-white/20 px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10",
              collapsed && "justify-center"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B1F45]/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col justify-between bg-[#0B1F45] p-4 text-white">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#155EEF] text-white">
                    <Hospital className="h-4 w-4" />
                  </span>
                  <span className="font-heading text-base font-bold">MediNexus</span>
                </div>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-md p-1.5 text-slate-200 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#EEF0FF] hover:bg-[#155EEF]/20 hover:text-white"
                  >
                    <NavIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg border border-white/20 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Viewport Column (Full remaining width) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Shared Sticky Topbar */}
        <header className="sticky top-0 z-20 flex w-full items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white text-[#172B4D] hover:bg-[#F1F5F9] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1 text-xs font-semibold text-[#667085]"
              >
                <span className="truncate">Dhaka Main Branch</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate text-[#0B1F45]">{breadcrumbSection}</span>
              </nav>
              <h1 className="truncate font-heading text-xl font-semibold text-[#0B1F45]">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#EAF2FF] px-3 py-1.5 text-xs font-semibold text-[#002979] sm:flex">
              <MapPin className="h-3.5 w-3.5" />
              <span>Asia/Dhaka</span>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white py-1 pr-3 pl-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#006A62] text-xs font-semibold text-white">
                {initials}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs leading-tight font-semibold text-[#0B1F45]">
                  {user.name}
                </p>
                <p className="text-[11px] leading-tight text-[#667085]">
                  {ROLE_LABELS[user.role]}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Fluid Content */}
        <main className="flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {(subtitle || actions) && (
            <section className="flex flex-wrap items-center justify-between gap-4">
              {subtitle && <p className="text-sm text-[#667085]">{subtitle}</p>}
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </section>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
