"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  AUTH_EXPIRED_EVENT,
  AUTH_UPDATED_EVENT,
  clearStoredAuthSession,
  getStoredAccessToken,
  getStoredRefreshToken,
  setRuntimeDemoMode,
  setStoredAuthSession,
  setTenantId,
} from "../lib/api/client";
import {
  fetchMeReal,
  loginReal,
  logoutReal,
  refreshTokenReal,
  registerOwnerReal,
} from "../lib/api/auth/real";
import {
  AccountOut,
  AuthResponse,
  LoginRequest,
  OnboardingPrompt,
  RegisterRequest,
  TenantOut,
  UserOut,
  WorkspaceOut,
} from "../lib/api/auth/schema";

export interface AuthUser {
  id: string;
  name: string;
  email?: string | null;
  role: string;
  phone: string;
  tenantId: string;
  isDemo: boolean;
}

interface AuthContextType {
  user: AuthUser;
  account: AccountOut | null;
  workspaces: WorkspaceOut[];
  authTenant: TenantOut | null;
  whatsappSetupStatus: string | null;
  onboardingPrompt: OnboardingPrompt | null;
  isAuthenticated: boolean;
  isDemoSession: boolean;
  isAuthLoading: boolean;
  login: (payload: LoginRequest) => Promise<AuthResponse>;
  register: (payload: RegisterRequest) => Promise<AuthResponse>;
  completeSessionAuth: (res: AuthResponse) => void;
  switchWorkspace: (tenantId: string) => Promise<AuthResponse>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
  enterDemoMode: () => void;
  /** Single seam to inject a bearer token directly */
  setAuthToken: (token: string) => void;
}

const DEMO_USER: AuthUser = {
  id: "usr-demo-001",
  name: "OmniAxiom Demo Owner",
  email: "demo@omniaxiom.local",
  role: "owner",
  phone: "+92 300 0000000",
  tenantId: "11111111-1111-1111-1111-111111111111",
  isDemo: true,
};

function mapUserOut(u: UserOut): AuthUser {
  return {
    id: u.id,
    name: u.full_name || u.email || u.phone_number,
    email: u.email,
    role: u.role,
    phone: u.phone_number,
    tenantId: u.tenant_id,
    isDemo: false,
  };
}

function mapAccountFallbackUser(acc?: AccountOut | null): AuthUser {
  const phone = acc?.identities.find((i) => i.kind === "phone")?.value || "";
  const email = acc?.identities.find((i) => i.kind === "email")?.value ?? null;
  return {
    id: acc?.id || "usr-account-001",
    name: acc?.full_name || phone || email || "OmniAxiom Account",
    email,
    role: "account",
    phone,
    tenantId: "",
    isDemo: false,
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser>(DEMO_USER);
  const [account, setAccount] = useState<AccountOut | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceOut[]>([]);
  const [authTenant, setAuthTenant] = useState<TenantOut | null>(null);
  const [whatsappSetupStatus, setWhatsappSetupStatus] = useState<string | null>(null);
  const [onboardingPrompt, setOnboardingPrompt] = useState<OnboardingPrompt | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  const applyAuthenticatedSession = useCallback(
    (data: {
      account?: AccountOut | null;
      workspaces?: WorkspaceOut[];
      user?: UserOut | null;
      tenant?: TenantOut | null;
      whatsapp_setup_status?: string | null;
      onboarding_prompt?: OnboardingPrompt | null;
    }) => {
      setAccount(data.account ?? null);
      setWorkspaces(data.workspaces ?? []);
      setUser(data.user ? mapUserOut(data.user) : mapAccountFallbackUser(data.account));
      setAuthTenant(data.tenant ?? null);
      setWhatsappSetupStatus(data.whatsapp_setup_status ?? null);
      setOnboardingPrompt(data.onboarding_prompt ?? null);
      setIsAuthenticated(true);
      if (data.tenant?.id) {
        setTenantId(data.tenant.id);
      }
    },
    []
  );

  const resetToDemo = useCallback(() => {
    setAccount(null);
    setWorkspaces([]);
    setUser(DEMO_USER);
    setAuthTenant(null);
    setWhatsappSetupStatus(null);
    setOnboardingPrompt(null);
    setIsAuthenticated(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = getStoredAccessToken();
    if (!token) {
      resetToDemo();
      return;
    }
    const me = await fetchMeReal();
    applyAuthenticatedSession(me);
  }, [applyAuthenticatedSession, resetToDemo]);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const token = getStoredAccessToken();
      if (!token) {
        if (active) {
          resetToDemo();
          setIsAuthLoading(false);
        }
        return;
      }

      try {
        const me = await fetchMeReal();
        if (active) {
          applyAuthenticatedSession(me);
        }
      } catch (err: any) {
        // Clear stale/invalid token on 401; on network error fall back to Demo cleanly
        if (err?.status === 401) {
          clearStoredAuthSession();
        }
        if (active) {
          resetToDemo();
        }
      } finally {
        if (active) {
          setIsAuthLoading(false);
        }
      }
    }

    hydrate();

    const handleUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<AuthResponse>).detail;
      if (detail?.account || detail?.user || detail?.tenant) {
        applyAuthenticatedSession(detail);
      }
    };

    const handleExpired = () => {
      clearStoredAuthSession();
      setRuntimeDemoMode(true);
      resetToDemo();
      queryClient.invalidateQueries();
    };

    window.addEventListener(AUTH_UPDATED_EVENT, handleUpdated);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => {
      active = false;
      window.removeEventListener(AUTH_UPDATED_EVENT, handleUpdated);
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    };
  }, [applyAuthenticatedSession, queryClient, resetToDemo]);

  const completeSessionAuth = useCallback(
    (res: AuthResponse) => {
      setStoredAuthSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
        tenantId: res.tenant?.id ?? null,
      });
      setRuntimeDemoMode(false);
      applyAuthenticatedSession(res);
      queryClient.invalidateQueries();
    },
    [applyAuthenticatedSession, queryClient]
  );

  const login = async (payload: LoginRequest): Promise<AuthResponse> => {
    const res = await loginReal(payload);
    completeSessionAuth(res);
    return res;
  };

  const register = async (payload: RegisterRequest): Promise<AuthResponse> => {
    const res = await registerOwnerReal(payload);
    completeSessionAuth(res);
    return res;
  };

  const switchWorkspace = async (tenantId: string): Promise<AuthResponse> => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) {
      throw new Error("No active refresh session available to switch workspaces.");
    }
    const res = await refreshTokenReal(refreshToken, tenantId);
    completeSessionAuth(res);
    return res;
  };

  const logout = () => {
    const refreshToken = getStoredRefreshToken();
    if (refreshToken) {
      logoutReal(refreshToken).catch(() => {
        // best-effort token revocation
      });
    }
    clearStoredAuthSession();
    setRuntimeDemoMode(true);
    resetToDemo();
    queryClient.invalidateQueries();
  };

  const enterDemoMode = () => {
    setRuntimeDemoMode(true);
    queryClient.invalidateQueries();
  };

  const setAuthToken = (token: string) => {
    setStoredAuthSession({ accessToken: token });
    setRuntimeDemoMode(false);
    refreshProfile().catch(() => {
      // ignore if token invalid
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        account,
        workspaces,
        authTenant,
        whatsappSetupStatus,
        onboardingPrompt,
        isAuthenticated,
        isDemoSession: !isAuthenticated,
        isAuthLoading,
        login,
        register,
        completeSessionAuth,
        switchWorkspace,
        refreshProfile,
        logout,
        enterDemoMode,
        setAuthToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
