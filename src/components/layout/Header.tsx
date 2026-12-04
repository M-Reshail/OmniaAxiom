"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "../../context/AppContext";
import { useTenants } from "../../lib/api/tenants/hooks";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ThemeToggle } from "../common/ThemeToggle";
import { SourceBadge } from "../common/SourceBadge";
import { OmniAxiomLogo } from "../common/OmniAxiomLogo";
import {
  Menu,
  ChevronDown,
  Building2,
  Boxes,
  Stethoscope,
  Car,
  ShoppingCart,
  MessageSquare,
  Shield,
  ShieldCheck,
  Check,
  Server,
  LogIn,
  LogOut,
  Settings,
  UserPlus,
  Lock,
} from "lucide-react";
import { BusinessDomainType, Tenant } from "../../types";

const domainIcons: Record<BusinessDomainType, React.ReactNode> = {
  real_estate: <Building2 className="w-3.5 h-3.5" />,
  wholesale: <Boxes className="w-3.5 h-3.5" />,
  healthcare: <Stethoscope className="w-3.5 h-3.5" />,
  automotive: <Car className="w-3.5 h-3.5" />,
  retail: <ShoppingCart className="w-3.5 h-3.5" />,
};

const domainLabels: Record<BusinessDomainType, string> = {
  real_estate: "Real Estate",
  wholesale: "Wholesale & B2B",
  healthcare: "Healthcare",
  automotive: "Automotive",
  retail: "Retail & E-Com",
};

export function Header() {
  const router = useRouter();
  const {
    activeTenant,
    setActiveTenant,
    activeDomain,
    setActiveDomain,
    backendReachable,
    setIsMobileNavOpen,
  } = useApp();

  const {
    user,
    workspaces,
    authTenant,
    isAuthenticated,
    isDemoSession,
    whatsappSetupStatus,
    switchWorkspace,
    logout,
  } = useAuth();
  const { showToast } = useToast();
  const { data: tenants = [] } = useTenants();
  const [tenantDropdownOpen, setTenantDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isSwitchingWs, setIsSwitchingWs] = useState(false);

  const initials = (user.name || "OA")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "OA";

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    showToast({
      type: "info",
      title: "Signed out",
      message: "Switched back to Demo Session.",
    });
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-theme-border bg-theme-card/85 backdrop-blur-md px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3 shrink-0 w-full">
      {/* Left: Mobile Menu + Brand + Tenant Selector */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={() => setIsMobileNavOpen(true)}
          type="button"
          className="lg:hidden p-1.5 rounded-lg border border-theme-border text-text-primary hover:bg-theme-secondary/40 transition shrink-0"
          aria-label="Open Navigation"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Brand Identity */}
        <Link href="/" className="flex items-center gap-2 shrink-0" title="View Public Showcase">
          <OmniAxiomLogo size="sm" showSubtitle subtitle="Platform Control" />
        </Link>

        <div className="h-4 w-px bg-theme-border hidden sm:block shrink-0" />

        {/* Tenant Selector (Authenticated workspace switcher or Demo tenant selector) */}
        <div className="relative shrink min-w-0">
          {isAuthenticated ? (
            <>
              <button
                onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
                type="button"
                disabled={isSwitchingWs}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-theme-border bg-theme-page hover:border-theme-accent transition text-xs font-semibold text-text-primary max-w-full"
                title={
                  authTenant
                    ? `Active JWT workspace (${authTenant.id}) — click to switch or create`
                    : "No active workspace selected"
                }
              >
                <Lock className={`w-3 h-3 shrink-0 ${authTenant ? "text-theme-success" : "text-theme-warning"}`} />
                <span className="truncate max-w-[110px] sm:max-w-[160px] md:max-w-[200px]">
                  {authTenant ? activeTenant.name : "Select Workspace"}
                </span>
                <span className="hidden md:inline text-[9px] px-1.5 py-0.2 rounded bg-theme-success/15 text-theme-success font-mono">
                  JWT
                </span>
                <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
              </button>

              {tenantDropdownOpen && (
                <div
                  className="absolute left-0 mt-1.5 w-72 rounded-xl border border-theme-border bg-theme-elevated shadow-xl p-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  onMouseLeave={() => setTenantDropdownOpen(false)}
                >
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-secondary flex items-center justify-between">
                    <span>Your Workspaces</span>
                    <span className="text-theme-success text-[9px] font-mono">JWT Session</span>
                  </div>
                  {workspaces.length === 0 ? (
                    <div className="px-2.5 py-2 text-[11px] text-text-secondary">
                      No workspaces on this account yet.
                    </div>
                  ) : (
                    workspaces.map((ws) => {
                      const isCurrentWs = authTenant?.id === ws.id;
                      return (
                        <button
                          key={ws.id}
                          type="button"
                          disabled={isCurrentWs || isSwitchingWs}
                          onClick={async () => {
                            setIsSwitchingWs(true);
                            try {
                              await switchWorkspace(ws.id);
                              setTenantDropdownOpen(false);
                              showToast({
                                type: "success",
                                title: "Workspace Switched",
                                message: `Active workspace is now ${ws.name}.`,
                              });
                            } catch (err: any) {
                              showToast({
                                type: "error",
                                title: "Switch Failed",
                                message: err?.message || "Could not switch workspace.",
                              });
                            } finally {
                              setIsSwitchingWs(false);
                            }
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition ${isCurrentWs
                              ? "bg-theme-secondary text-text-primary font-bold"
                              : "text-text-primary hover:bg-theme-secondary/40"
                            }`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="truncate">{ws.name}</div>
                            <div className="text-[10px] text-text-secondary font-mono mt-0.5">
                              {ws.domain} • {ws.role}
                            </div>
                          </div>
                          {isCurrentWs && (
                            <Check className="w-3.5 h-3.5 text-theme-success shrink-0" />
                          )}
                        </button>
                      );
                    })
                  )}
                  <div className="mt-1 pt-1 border-t border-theme-border">
                    <Link
                      href="/tenants?onboarding=create"
                      onClick={() => setTenantDropdownOpen(false)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-theme-accent font-semibold hover:bg-theme-secondary/40 transition"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Manage / Create Workspace</span>
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => setTenantDropdownOpen(!tenantDropdownOpen)}
                type="button"
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-theme-border bg-theme-page hover:border-theme-accent transition text-xs font-semibold text-text-primary max-w-full"
                title="Demo tenant scope selector"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-theme-accent shrink-0" />
                <span className="truncate max-w-[110px] sm:max-w-[150px] md:max-w-[180px]">
                  {activeTenant.name}
                </span>
                <ChevronDown className="w-3 h-3 opacity-60 ml-0.5 shrink-0" />
              </button>

              {tenantDropdownOpen && (
                <div
                  className="absolute left-0 mt-1.5 w-72 rounded-xl border border-theme-border bg-theme-elevated shadow-xl p-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  onMouseLeave={() => setTenantDropdownOpen(false)}
                >
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-secondary flex items-center justify-between">
                    <span>Select Demo Tenant</span>
                    <span className="text-theme-warning text-[9px]">Demo Scoping</span>
                  </div>
                  {tenants.map((t) => {
                    const domainKey = (t.primary_domain || "real_estate") as BusinessDomainType;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          const selectedTenant: Tenant = {
                            id: t.id,
                            name: t.name,
                            slug: t.slug,
                            primary_domain: domainKey,
                            status: t.status,
                            whatsapp_number: t.whatsapp_number,
                            plan: t.plan,
                            monthly_usage_percent: t.monthly_usage_percent,
                            members_count: t.members_count,
                            created_at: t.created_at,
                          };
                          setActiveTenant(selectedTenant);
                          setActiveDomain(domainKey);
                          setTenantDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition ${activeTenant.id === t.id
                            ? "bg-theme-secondary text-text-primary font-bold"
                            : "text-text-primary hover:bg-theme-secondary/40"
                          }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate">{t.name}</div>
                          <div className="text-[10px] text-text-secondary flex items-center gap-1 mt-0.5">
                            {domainIcons[domainKey]}
                            <span>{domainLabels[domainKey]}</span>
                          </div>
                        </div>
                        {activeTenant.id === t.id && (
                          <Check className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Active Domain Pill */}
        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-theme-border bg-theme-secondary/30 text-xs font-medium text-text-primary">
          <span className="text-theme-accent">{domainIcons[activeDomain]}</span>
          <span>{domainLabels[activeDomain]}</span>
          <span className="text-[10px] text-text-secondary">Vertical</span>
        </div>
      </div>

      {/* Right: Operational Status Badges + Theme Toggle + User Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Backend Connectivity Status */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-card text-xs shrink-0 whitespace-nowrap">
          <Server className="w-3.5 h-3.5 text-text-secondary" />
          <span className="text-text-secondary">Backend:</span>
          {backendReachable ? (
            <span className="text-theme-success font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-theme-success animate-pulse" />
              Live
            </span>
          ) : (
            <span className="text-theme-warning font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-theme-warning" />
              Offline
            </span>
          )}
        </div>

        {/* Auth Session Pill */}
        {isAuthenticated ? (
          <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme-success/30 bg-theme-success/10 text-xs text-theme-success shrink-0 whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold">JWT Authenticated</span>
          </div>
        ) : (
          isDemoSession && (
            <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-secondary/30 text-xs text-text-secondary shrink-0 whitespace-nowrap">
              <Shield className="w-3.5 h-3.5 text-theme-warning" />
              <span className="text-[11px]">Demo session</span>
            </div>
          )
        )}

        {/* WhatsApp Channel Status (Honest Reporting from /auth/me when signed in) */}
        <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-card text-xs shrink-0 whitespace-nowrap">
          <MessageSquare className="w-3.5 h-3.5 text-text-secondary" />
          <span className="text-text-secondary">WhatsApp:</span>
          {isAuthenticated ? (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${whatsappSetupStatus === "connected"
                  ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                  : whatsappSetupStatus === "confirmed_unregistered"
                    ? "bg-theme-info/15 text-theme-info border-theme-info/30"
                    : "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                }`}
            >
              {whatsappSetupStatus === "connected"
                ? "Connected"
                : whatsappSetupStatus === "confirmed_unregistered"
                  ? "Number Confirmed"
                  : "Setup Pending"}
            </span>
          ) : (
            <SourceBadge status="Not exposed by backend" size="sm" />
          )}
        </div>

        {/* Light / Dark Mode Toggle */}
        <div className="shrink-0">
          <ThemeToggle />
        </div>

        {/* User Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full bg-theme-secondary/60 border border-theme-border hover:border-theme-accent transition"
            title={user.name}
          >
            <div className="w-7 h-7 rounded-full bg-theme-accent text-white flex items-center justify-center text-[11px] font-bold shadow-xs select-none">
              {initials}
            </div>
            <span className="hidden md:inline text-xs font-semibold text-text-primary max-w-[100px] truncate">
              {isAuthenticated ? user.name.split(" ")[0] : "Account"}
            </span>
            <ChevronDown className="w-3 h-3 text-text-secondary" />
          </button>

          {userMenuOpen && (
            <div
              className="absolute right-0 mt-1.5 w-64 rounded-xl border border-theme-border bg-theme-elevated shadow-xl p-2 z-50 text-xs space-y-1.5"
              onMouseLeave={() => setUserMenuOpen(false)}
            >
              <div className="px-2.5 py-2 rounded-lg bg-theme-page border border-theme-border">
                <div className="font-bold text-text-primary truncate">{user.name}</div>
                <div className="text-[11px] text-text-secondary font-mono truncate">
                  {user.phone}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-theme-accent/15 text-theme-accent font-semibold uppercase">
                    {user.role}
                  </span>
                  <span className="text-[10px] text-text-secondary truncate">
                    {isAuthenticated ? (authTenant?.name || "Account (No Workspace)") : "Demo Mode"}
                  </span>
                </div>
              </div>

              <Link
                href="/settings"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-theme-secondary/40 text-text-primary font-medium transition"
              >
                <Settings className="w-3.5 h-3.5 text-text-secondary" />
                <span>Account & Settings</span>
              </Link>

              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-theme-danger/10 text-theme-danger font-semibold transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-theme-secondary/40 text-theme-accent font-semibold transition"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-theme-secondary/40 text-text-primary font-semibold transition"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register Agency</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
