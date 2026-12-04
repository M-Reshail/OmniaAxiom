"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { OmniAxiomLogo } from "../common/OmniAxiomLogo";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "../../context/AppContext";
import {
  LayoutDashboard,
  Building,
  Layers,
  Package,
  Bot,
  MessageCircle,
  Activity,
  Cpu,
  Settings,
  Radio,
  CalendarDays,
  MapPin,
  CheckSquare,
  FileText,
  Users,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const NAVIGATION_GROUPS: NavGroup[] = [
  {
    group: "OVERVIEW",
    items: [
      {
        title: "Mission Control",
        href: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    group: "OPERATIONS",
    items: [
      {
        title: "Conversations",
        href: "/conversations",
        icon: MessageCircle,
      },
      {
        title: "Site Visits",
        href: "/visits",
        icon: MapPin,
      },
      {
        title: "Calendar Sync",
        href: "/calendar",
        icon: CalendarDays,
      },
      {
        title: "Approvals Queue",
        href: "/approvals",
        icon: CheckSquare,
      },
    ],
  },
  {
    group: "BUSINESS & INVENTORY",
    items: [
      {
        title: "Tenants",
        href: "/tenants",
        icon: Building,
      },
      {
        title: "Domains & Schema",
        href: "/domains",
        icon: Layers,
      },
      {
        title: "Inventory",
        href: "/inventory",
        icon: Package,
      },
      {
        title: "Knowledge Base",
        href: "/documents",
        icon: FileText,
      },
    ],
  },
  {
    group: "AI PLATFORM",
    items: [
      {
        title: "AI Agents",
        href: "/agents",
        icon: Bot,
      },
      {
        title: "WhatsApp Channels",
        href: "/channels",
        icon: Radio,
      },
      {
        title: "Activity Logs",
        href: "/activity",
        icon: Activity,
      },
      {
        title: "Monitoring & Memory",
        href: "/monitoring",
        icon: Cpu,
      },
      {
        title: "Diagnostics & NLU",
        href: "/diagnostics",
        icon: Terminal,
      },
    ],
  },
  {
    group: "SETTINGS",
    items: [
      {
        title: "Team & Roles",
        href: "/team",
        icon: Users,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const {
    isSidebarCollapsed,
    toggleSidebar,
    isMobileNavOpen,
    closeMobileNav,
  } = useApp();

  const sidebarRef = useRef<HTMLDivElement>(null);

  // Clear optimistic active state once Next.js finishes navigating to the target pathname
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Close mobile nav on Esc key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileNav();
      }
    };
    if (isMobileNavOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen, closeMobileNav]);

  return (
    <>
      {/* Mobile Backdrop Overlay with Click-Outside to Dismiss */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-200"
          onClick={closeMobileNav}
          aria-label="Close navigation overlay"
        />
      )}

      {/* Main Sidebar */}
      <aside
        ref={sidebarRef}
        className={`fixed lg:static top-0 bottom-0 left-0 z-50 flex flex-col justify-between border-r border-theme-border bg-theme-sidebar text-text-sidebar transition-all duration-200 select-none ${isMobileNavOpen
          ? "translate-x-0 w-72 shadow-2xl"
          : "-translate-x-full lg:translate-x-0"
          } ${isSidebarCollapsed ? "lg:w-18" : "lg:w-64"}`}
      >
        {/* Top: Header / Close */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-theme-border/20">
            <Link
              href="/dashboard"
              onClick={closeMobileNav}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <OmniAxiomLogo
                size="md"
                compact={isSidebarCollapsed}
                showSubtitle
                subtitle="Autonomous Ops"
                textClassName="text-text-sidebar"
              />
            </Link>

            {/* Mobile Close Button */}
            <button
              onClick={closeMobileNav}
              className="lg:hidden p-1.5 rounded-lg text-text-sidebar-muted hover:text-text-sidebar hover:bg-white/10 transition"
              aria-label="Close Navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Groups */}
          <nav className="p-2 space-y-5 overflow-y-auto max-h-[calc(100vh-140px)]">
            {NAVIGATION_GROUPS.map((group) => (
              <div key={group.group} className="space-y-1">
                {!isSidebarCollapsed && (
                  <div className="px-3 py-1 text-[10px] font-bold tracking-wider text-text-sidebar-muted/70 uppercase">
                    {group.group}
                  </div>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isRouteMatch =
                      pathname === item.href ||
                      (item.href !== "/" && pathname.startsWith(item.href));
                    const isActive = pendingHref ? pendingHref === item.href : isRouteMatch;
                    const isTransitioning = pendingHref === item.href && !isRouteMatch;
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        prefetch={false}
                        onMouseEnter={() => router.prefetch(item.href)}
                        onFocus={() => router.prefetch(item.href)}
                        onClick={() => {
                          if (!isRouteMatch) {
                            setPendingHref(item.href);
                          }
                          closeMobileNav();
                        }}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 group relative ${isActive
                          ? "bg-orange-600 text-white shadow-[0_0_16px_rgba(234,88,12,0.32)]"
                          : "text-text-sidebar-muted hover:bg-white/10 hover:text-text-sidebar"
                          }`}
                        title={isSidebarCollapsed ? item.title : undefined}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!isSidebarCollapsed && (
                          <div className="flex-1 flex items-center justify-between min-w-0">
                            <span className="truncate">{item.title}</span>
                            {isTransitioning ? (
                              <span className="w-2 h-2 rounded-full bg-white/80 animate-ping shrink-0" />
                            ) : item.badge && (
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${item.badgeColor ||
                                  (isActive
                                    ? "bg-white/20 text-white"
                                    : "bg-white/10 text-text-sidebar-muted")
                                  }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Section: Collapse Toggle & Platform Pill */}
        <div className="p-3 border-t border-theme-border/20 space-y-2">
          {!isSidebarCollapsed && (
            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] text-text-sidebar-muted flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-theme-accent shrink-0" />
              <div className="truncate">
                <div className="font-semibold text-text-sidebar">Autonomous Ops</div>
                <div className="text-[10px] opacity-75">Multi-Domain AI</div>
              </div>
            </div>
          )}

          {/* Desktop Collapse Toggle */}
          <button
            onClick={toggleSidebar}
            type="button"
            className="hidden lg:flex w-full items-center justify-center p-2 rounded-xl text-text-sidebar-muted hover:text-text-sidebar hover:bg-white/10 transition text-xs font-medium"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <div className="flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" />
                <span>Collapse Navigation</span>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
