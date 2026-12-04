"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  useCreateWorkspace,
  useDomains,
  useRequirements,
  useUpdateProfile,
} from "../../lib/api/auth/hooks";
import { useTenants } from "../../lib/api/tenants/hooks";
import { UITenantItem } from "../../lib/api/tenants/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  Building2,
  Search,
  Plus,
  Phone,
  Calendar,
  CheckCircle2,
  Layers,
  Shield,
  Eye,
  ArrowRightLeft,
} from "lucide-react";
import { BusinessDomainType, Tenant } from "../../types";

export default function TenantsPage() {
  const { activeTenant, setActiveTenant, setActiveDomain } = useApp();
  const {
    isAuthenticated,
    account,
    workspaces,
    authTenant,
    whatsappSetupStatus,
    switchWorkspace,
  } = useAuth();
  const { showToast } = useToast();
  const { data: initialTenants = [], isLoading, isError, error, refetch } = useTenants();
  const { data: domainOptions = [] } = useDomains();
  const { data: reqData } = useRequirements("create_workspace");
  const updateProfileMutation = useUpdateProfile();
  const createWorkspaceMutation = useCreateWorkspace();

  const [localTenants, setLocalTenants] = useState<UITenantItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [selectedTenant, setSelectedTenant] = useState<UITenantItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);

  // Demo org form state
  const [newTenantName, setNewTenantName] = useState("");
  const [newDomain, setNewDomain] = useState<BusinessDomainType>("real_estate");
  const [newPhone, setNewPhone] = useState("+92 300 ");

  // Real workspace creation form state (POST /api/v1/workspaces)
  const [wsOwnerName, setWsOwnerName] = useState("");
  const [wsName, setWsName] = useState("");
  const [wsDomain, setWsDomain] = useState("property");
  const [wsKind, setWsKind] = useState<"business" | "individual">("business");
  const [wsError, setWsError] = useState<string | null>(null);

  useEffect(() => {
    if (account?.full_name) {
      setWsOwnerName(account.full_name);
    }
  }, [account?.full_name]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      isAuthenticated &&
      window.location.search.includes("onboarding=create")
    ) {
      setIsWorkspaceModalOpen(true);
    }
  }, [isAuthenticated]);

  const tenants = localTenants.length > 0 ? localTenants : initialTenants;

  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.whatsapp_number && t.whatsapp_number.includes(searchQuery));

    const matchesDomain =
      domainFilter === "all" || t.primary_domain === domainFilter;

    return matchesSearch && matchesDomain;
  });

  const handleCreateRealWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    setWsError(null);

    try {
      if (!account?.full_name) {
        if (!wsOwnerName.trim()) {
          setWsError("Your full name is required before creating a workspace.");
          return;
        }
        await updateProfileMutation.mutateAsync({ full_name: wsOwnerName.trim() });
      }

      const authRes = await createWorkspaceMutation.mutateAsync({
        name: wsName.trim(),
        domain: wsDomain || "property",
        kind: wsKind,
      });

      showToast({
        type: "success",
        title: `Workspace "${authRes.tenant?.name || wsName.trim()}" Created`,
        message: "Your session is now switched into the new workspace.",
      });
      setIsWorkspaceModalOpen(false);
      setWsName("");
    } catch (err: any) {
      setWsError(err?.message || "Could not create workspace.");
    }
  };

  const handleSwitchWorkspace = async (tenantId: string, name: string) => {
    setSwitchingId(tenantId);
    try {
      await switchWorkspace(tenantId);
      showToast({
        type: "success",
        title: "Workspace Switched",
        message: `Session moved to ${name}.`,
      });
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Workspace Switch Failed",
        message: err?.message || "Could not switch workspace.",
      });
    } finally {
      setSwitchingId(null);
    }
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTenantName.trim()) return;

    const newSlug = newTenantName.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const created: UITenantItem = {
      id: `tn-${Date.now()}`,
      name: newTenantName,
      slug: newSlug,
      primary_domain: newDomain,
      status: "active",
      whatsapp_number: newPhone,
      plan: "Standard Growth",
      monthly_usage_percent: 10,
      members_count: 1,
      created_at: new Date().toISOString(),
      source: "Demo",
    };

    setLocalTenants([created, ...tenants]);
    setIsCreateModalOpen(false);
    setNewTenantName("");
  };

  const sourceStatus = tenants[0]?.source || "Demo";
  const createWorkspaceReq = reqData?.requirements?.[0];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Multi-Tenant Workspaces
            </span>
            <SourceBadge status={isAuthenticated ? "Live" : sourceStatus} size="sm" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Business Organizations &amp; Workspaces
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            {isAuthenticated
              ? "Manage and switch across your authenticated workspaces via POST /api/v1/workspaces and POST /api/v1/auth/refresh."
              : "OmniAxiom isolates every conversation, inventory item, and webhook per tenant. Sign in to create or switch live workspaces."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => setIsWorkspaceModalOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Workspace</span>
            </button>
          ) : (
            <>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-theme-border bg-theme-card hover:border-theme-accent text-text-primary flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4 text-theme-accent" />
                <span>Register Real Agency</span>
              </Link>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Demo Org</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live Authenticated Tenant Card + Real Workspaces List */}
      {isAuthenticated && (
        <div className="space-y-4">
          {authTenant ? (
            <div className="p-5 rounded-2xl border border-theme-success/40 bg-theme-success/10 shadow-xs space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-theme-success" />
                  <span className="text-base font-bold text-text-primary">
                    {authTenant.name}
                  </span>
                  <SourceBadge status="Live" size="sm" />
                </div>
                <span className="font-mono text-[11px] text-text-secondary">
                  JWT Tenant ID: {authTenant.id}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                <div>Domain: <b>{authTenant.domain}</b></div>
                <div>WhatsApp: <b>{authTenant.business_whatsapp_number || "Not configured"}</b></div>
                <div className="flex items-center justify-between gap-2">
                  <span>Setup: <b>{whatsappSetupStatus}</b></span>
                  <Link
                    href="/settings#verification"
                    className="text-theme-accent underline font-sans font-semibold"
                  >
                    CNIC Verification →
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl border border-theme-warning/40 bg-theme-warning/10 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-text-primary">No Active Workspace Selected</div>
                <p className="text-text-secondary mt-0.5">
                  {createWorkspaceReq && !createWorkspaceReq.allowed && createWorkspaceReq.missing[0]
                    ? createWorkspaceReq.missing[0].message
                    : "Create your first business or individual workspace to start using inventory and WhatsApp automation."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsWorkspaceModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-theme-accent text-white font-semibold shrink-0"
              >
                Create Workspace Now
              </button>
            </div>
          )}

          {workspaces.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Your Workspaces ({workspaces.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {workspaces.map((ws) => {
                  const isCurrent = authTenant?.id === ws.id;
                  return (
                    <div
                      key={ws.id}
                      className={`p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
                        isCurrent
                          ? "border-theme-success bg-theme-card ring-1 ring-theme-success/30"
                          : "border-theme-border bg-theme-card hover:border-theme-accent/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-text-primary truncate">{ws.name}</h3>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-success/15 text-theme-success">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-text-secondary mt-1">
                          domain: {ws.domain} • kind: {ws.kind} • role: {ws.role}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isCurrent || switchingId === ws.id}
                        onClick={() => handleSwitchWorkspace(ws.id, ws.name)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                          isCurrent
                            ? "bg-theme-secondary text-text-secondary cursor-default"
                            : "bg-theme-accent text-white hover:opacity-90"
                        }`}
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>{isCurrent ? "Active" : switchingId === ws.id ? "Switching..." : "Switch"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-theme-border bg-theme-card shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by business name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-semibold text-text-secondary shrink-0">
            Domain:
          </label>
          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-theme-border bg-theme-page text-xs font-medium text-text-primary focus:outline-none focus:border-theme-accent"
          >
            <option value="all">All Domains</option>
            <option value="real_estate">Real Estate</option>
            <option value="wholesale">Wholesale</option>
            <option value="healthcare">Healthcare</option>
            <option value="automotive">Automotive</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState
          title="Could Not Load Tenants"
          message={error?.message}
          onRetry={() => refetch()}
        />
      ) : (
        /* Tenants Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTenants.map((t) => {
            const isCurrent = activeTenant.id === t.id;

            return (
              <div
                key={t.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isCurrent
                    ? "border-theme-accent bg-theme-card shadow-md ring-2 ring-theme-accent/20"
                    : "border-theme-border bg-theme-card hover:border-theme-accent/40 shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-theme-secondary flex items-center justify-center text-text-primary font-bold text-sm shrink-0 border border-theme-border">
                        <Building2 className="w-5 h-5 text-theme-accent" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-text-primary">
                            {t.name}
                          </h3>
                          {isCurrent && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-theme-accent text-white">
                              Active Context
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-text-secondary font-mono mt-0.5">
                          slug: {t.slug}
                        </div>
                      </div>
                    </div>

                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-theme-success/15 text-theme-success border-theme-success/30">
                      {t.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-theme-border/60 text-xs text-text-secondary">
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-text-secondary" />
                      <span>Domain: <b className="text-text-primary">{t.primary_domain}</b></span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-text-secondary" />
                      <span className="truncate">{t.whatsapp_number}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-text-secondary" />
                      <span>Plan: {t.plan}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-text-secondary" />
                      <span>{t.members_count} team members</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-theme-border/60 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedTenant(t)}
                    className="px-3 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary transition flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </button>

                  <button
                    onClick={() => {
                      const domainKey = (t.primary_domain || "real_estate") as BusinessDomainType;
                      const newContextTenant: Tenant = {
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
                      setActiveTenant(newContextTenant);
                      setActiveDomain(domainKey);
                    }}
                    disabled={isCurrent}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isCurrent
                        ? "bg-theme-secondary text-text-secondary cursor-default"
                        : "bg-theme-accent text-white hover:opacity-90 shadow-sm"
                    }`}
                  >
                    {isCurrent ? "Active Tenant" : "Switch Context"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tenant Detail Drawer Modal */}
      <Modal
        isOpen={Boolean(selectedTenant)}
        onClose={() => setSelectedTenant(null)}
        title={selectedTenant?.name || "Tenant Profile"}
      >
        {selectedTenant && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl border border-theme-border bg-theme-secondary/20 space-y-1">
              <div className="font-semibold text-text-primary">
                Tenant Isolation ID (UUID)
              </div>
              <div className="font-mono text-text-secondary select-all break-all">
                {selectedTenant.id}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-theme-border bg-theme-page">
                <div className="text-[10px] text-text-secondary uppercase">
                  Primary Domain
                </div>
                <div className="text-sm font-bold text-text-primary capitalize mt-0.5">
                  {selectedTenant.primary_domain}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-theme-border bg-theme-page">
                <div className="text-[10px] text-text-secondary uppercase">
                  WhatsApp Number
                </div>
                <div className="text-sm font-bold text-text-primary mt-0.5 font-mono">
                  {selectedTenant.whatsapp_number}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-theme-border bg-theme-page space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-secondary uppercase">
                  Monthly Turn Quota
                </span>
                <span className="font-mono font-bold text-text-primary">
                  {selectedTenant.monthly_usage_percent}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-theme-secondary overflow-hidden">
                <div
                  className="h-full bg-theme-accent rounded-full"
                  style={{ width: `${selectedTenant.monthly_usage_percent}%` }}
                />
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedTenant(null)}
                className="px-4 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Real Workspace Modal (POST /api/v1/workspaces) */}
      <Modal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        title="Create Real Workspace"
      >
        <form onSubmit={handleCreateRealWorkspace} className="space-y-4 text-xs">
          {!account?.full_name && (
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Your Full Name (required once via <code>/auth/me/profile</code>)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mohid Naghman"
                value={wsOwnerName}
                onChange={(e) => setWsOwnerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Workspace Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lahore Prime Estates"
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Domain (<code>GET /api/v1/domains</code>)
              </label>
              <select
                value={wsDomain}
                onChange={(e) => setWsDomain(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              >
                {(domainOptions.length > 0
                  ? domainOptions
                  : [{ key: "property", display_name: "Real Estate & Housing" }]
                ).map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.display_name} ({d.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Workspace Kind
              </label>
              <select
                value={wsKind}
                onChange={(e) => setWsKind(e.target.value as "business" | "individual")}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              >
                <option value="business">Business Team</option>
                <option value="individual">Sole Trader (Individual)</option>
              </select>
            </div>
          </div>

          {wsError && (
            <div className="p-3 rounded-lg border border-theme-danger/40 bg-theme-danger/10 text-theme-danger font-medium">
              {wsError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsWorkspaceModalOpen(false)}
              className="px-3.5 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createWorkspaceMutation.isPending || updateProfileMutation.isPending}
              className="px-4 py-1.5 rounded-lg bg-theme-accent text-white text-xs font-semibold hover:opacity-90 shadow-sm disabled:opacity-50"
            >
              {createWorkspaceMutation.isPending ? "Creating..." : "Create & Enter Workspace"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Onboard New Demo Tenant Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Onboard New Business Organization"
      >
        <form onSubmit={handleCreateTenant} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Business Organization Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Al-Madina Hardware Wholesalers"
              value={newTenantName}
              onChange={(e) => setNewTenantName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Primary Business Domain
            </label>
            <select
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value as BusinessDomainType)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            >
              <option value="real_estate">Real Estate & Property Management</option>
              <option value="wholesale">Wholesale & FMCG Distribution</option>
              <option value="healthcare">Medical Clinics & Healthcare</option>
              <option value="automotive">Automotive Fleet & Dealerships</option>
              <option value="retail">Retail & E-Commerce Catalog</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              WhatsApp Business Phone Number
            </label>
            <input
              type="text"
              required
              placeholder="+92 300 1234567"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-3.5 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-theme-accent text-white text-xs font-semibold hover:opacity-90 shadow-sm"
            >
              Register Tenant
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
