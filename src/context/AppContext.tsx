"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Tenant, BusinessDomainType } from "../types";
import { fetchHealthReal } from "../lib/api/health/real";
import {
  getRuntimeDemoMode,
  getStoredAccessToken,
  setRuntimeDemoMode,
  setTenantId,
} from "../lib/api/client";
import { useAuth } from "./AuthContext";

export const DEFAULT_ACTIVE_TENANT: Tenant = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "Apex Real Estate & Developments",
  slug: "apex-realty",
  primary_domain: "real_estate",
  status: "active",
  whatsapp_number: "+92 300 1234567",
  plan: "Enterprise Pro",
  monthly_usage_percent: 82,
  members_count: 14,
  created_at: "2026-01-15T00:00:00Z",
};

function mapBackendDomainToUi(domain?: string): BusinessDomainType {
  if (!domain || domain === "property" || domain === "real_estate") {
    return "real_estate";
  }
  if (domain === "wholesale" || domain === "healthcare" || domain === "automotive" || domain === "retail") {
    return domain;
  }
  return "real_estate";
}

interface AppContextType {
  activeTenant: Tenant;
  setActiveTenant: (tenant: Tenant) => void;
  activeDomain: BusinessDomainType;
  setActiveDomain: (domain: BusinessDomainType) => void;
  isDemoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  toggleDemoMode: () => void;
  backendReachable: boolean;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
  isMobileNavOpen: boolean;
  setIsMobileNavOpen: (open: boolean) => void;
  closeMobileNav: () => void;
  refreshBackendStatus: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { authTenant, isAuthenticated } = useAuth();

  const [activeTenant, setActiveTenantState] = useState<Tenant>(DEFAULT_ACTIVE_TENANT);
  const [activeDomain, setActiveDomain] = useState<BusinessDomainType>("real_estate");
  const [isDemoMode, setIsDemoModeState] = useState<boolean>(true);
  const [backendReachable, setBackendReachable] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  // Sync demo mode flag from storage/auth state on mount
  useEffect(() => {
    const stored = getRuntimeDemoMode();
    if (stored !== null) {
      setIsDemoModeState(stored);
    } else {
      setIsDemoModeState(!getStoredAccessToken());
    }
  }, []);

  // Sync active tenant with authenticated JWT tenant
  useEffect(() => {
    if (isAuthenticated && authTenant) {
      const uiDomain = mapBackendDomainToUi(authTenant.domain);
      const synced: Tenant = {
        id: authTenant.id,
        name: authTenant.name,
        slug: authTenant.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        primary_domain: uiDomain,
        status: authTenant.is_active ? "active" : "suspended",
        whatsapp_number: authTenant.business_whatsapp_number || "Not configured",
        plan: "Authenticated Workspace",
        monthly_usage_percent: 0,
        members_count: 1,
        created_at: new Date().toISOString(),
      };
      setActiveTenantState(synced);
      setActiveDomain(uiDomain);
      setTenantId(authTenant.id);

      const stored = getRuntimeDemoMode();
      if (stored !== true) {
        setIsDemoModeState(false);
        setRuntimeDemoMode(false);
      }
    } else if (!isAuthenticated) {
      const stored = getRuntimeDemoMode();
      if (stored === null) {
        setIsDemoModeState(true);
      }
    }
  }, [authTenant, isAuthenticated]);

  const setActiveTenant = useCallback((tenant: Tenant) => {
    setActiveTenantState(tenant);
    setTenantId(tenant.id);
    queryClient.invalidateQueries();
  }, [queryClient]);

  const setDemoMode = useCallback((enabled: boolean) => {
    setIsDemoModeState(enabled);
    setRuntimeDemoMode(enabled);
    queryClient.invalidateQueries();
  }, [queryClient]);

  const toggleDemoMode = useCallback(() => {
    setIsDemoModeState((prev) => {
      const next = !prev;
      setRuntimeDemoMode(next);
      return next;
    });
    queryClient.invalidateQueries();
  }, [queryClient]);

  const refreshBackendStatus = useCallback(async () => {
    try {
      const res = await fetchHealthReal();
      const isLive = res.status === "ok";
      setBackendReachable(isLive);
      if (!isLive && !getStoredAccessToken()) {
        setIsDemoModeState(true);
      }
    } catch {
      setBackendReachable(false);
      if (getRuntimeDemoMode() === null) {
        setIsDemoModeState(true);
      }
    }
  }, []);

  useEffect(() => {
    const p = typeof window !== "undefined" ? window.location.pathname : "/";
    if (p === "/" || p === "/pricing" || p === "/contact") {
      return;
    }
    refreshBackendStatus();
  }, [refreshBackendStatus]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const closeMobileNav = () => {
    setIsMobileNavOpen(false);
  };

  return (
    <AppContext.Provider
      value={{
        activeTenant,
        setActiveTenant,
        activeDomain,
        setActiveDomain,
        isDemoMode,
        setDemoMode,
        toggleDemoMode,
        backendReachable,
        isSidebarCollapsed,
        toggleSidebar,
        isMobileNavOpen,
        setIsMobileNavOpen,
        closeMobileNav,
        refreshBackendStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
