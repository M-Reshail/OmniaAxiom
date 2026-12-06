"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import { useToast } from "../../context/ToastContext";
import { useFields } from "../../lib/api/fields/hooks";
import { UIFieldDefinition } from "../../lib/api/fields/schema";
import {
  usePropertiesPage,
  useCreateProperty,
  useUpdateProperty,
  useDeleteProperty,
} from "../../lib/api/properties/hooks";
import {
  isPendingApprovalResponse,
  UIPropertyItem,
  PROPERTY_STATUS_VALUES,
} from "../../lib/api/properties/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import { formatPKR } from "../../lib/utils/format";
import {
  Building2,
  Boxes,
  Search,
  Plus,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  Filter,
  ChevronLeft,
  ChevronRight,
  BedDouble,
  Bath,
  Flame,
  Zap,
} from "lucide-react";

interface LocalWholesaleItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  unit_price: number;
  warehouse_location: string;
}

const MOCK_WHOLESALE_ITEMS: LocalWholesaleItem[] = [
  {
    id: "wh-01",
    sku: "BEV-PEP-15L",
    name: "Pepsi Cola 1.5 Litre (Pack of 6)",
    category: "Beverages",
    quantity: 850,
    unit: "Packs",
    unit_price: 1140,
    warehouse_location: "Warehouse A - Bay 14",
  },
  {
    id: "wh-02",
    sku: "MAS-SHN-B50G",
    name: "Shan Special Biryani Masala 50g (Carton of 48)",
    category: "Spices & Food Ingredients",
    quantity: 320,
    unit: "Cartons",
    unit_price: 4320,
    warehouse_location: "Warehouse B - Shelf 02",
  },
  {
    id: "wh-03",
    sku: "DRY-OLP-1L",
    name: "Olper's Full Cream UHT Milk 1 Litre (Crate of 12)",
    category: "Dairy & Breakfast",
    quantity: 410,
    unit: "Crates",
    unit_price: 3480,
    warehouse_location: "Warehouse Cold Storage C",
  },
];

const PAGE_LIMIT = 20;

const RELATIONAL_FIELD_KEYS = new Set([
  "title",
  "price",
  "area",
  "description",
  "status",
  "bedrooms",
  "bathrooms",
  "has_gas",
  "has_electricity",
  "utility_issues",
]);

function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "available":
      return "bg-theme-success/15 text-theme-success border-theme-success/30";
    case "reserved":
      return "bg-theme-warning/15 text-theme-warning border-theme-warning/30";
    case "sold":
      return "bg-theme-info/15 text-theme-info border-theme-info/30";
    case "draft":
    default:
      return "bg-theme-secondary text-text-secondary border-theme-border";
  }
}

export default function InventoryPage() {
  const { setDemoMode } = useApp();
  const { showToast } = useToast();

  const [domainView, setDomainView] = useState<"real_estate" | "wholesale">("real_estate");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [areaFilter, setAreaFilter] = useState("");
  const [minPriceFilter, setMinPriceFilter] = useState("");
  const [maxPriceFilter, setMaxPriceFilter] = useState("");
  const [pageOffset, setPageOffset] = useState(0);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<UIPropertyItem | null>(null);
  const [viewingProperty, setViewingProperty] = useState<UIPropertyItem | null>(null);
  const [deletingProperty, setDeletingProperty] = useState<UIPropertyItem | null>(null);

  const queryFilters = useMemo(
    () => ({
      status: statusFilter,
      area: areaFilter.trim() || undefined,
      minPrice: minPriceFilter ? Number(minPriceFilter) : undefined,
      maxPrice: maxPriceFilter ? Number(maxPriceFilter) : undefined,
      limit: PAGE_LIMIT,
      offset: pageOffset,
    }),
    [statusFilter, areaFilter, minPriceFilter, maxPriceFilter, pageOffset]
  );

  const {
    data: propertiesPage,
    isLoading,
    isError,
    error,
    refetch,
  } = usePropertiesPage(queryFilters);
  const properties = propertiesPage?.items ?? [];
  const paginationMeta = propertiesPage?.pagination ?? null;

  const { data: schemaFields = [] } = useFields("real_estate", "property");
  const customSchemaFields = useMemo(
    () => schemaFields.filter((f) => !RELATIONAL_FIELD_KEYS.has(f.name)),
    [schemaFields]
  );

  const createPropMutation = useCreateProperty("real_estate");
  const updatePropMutation = useUpdateProperty("real_estate");
  const deletePropMutation = useDeleteProperty();

  // Property Form State
  const [propTitle, setPropTitle] = useState("");
  const [propPrice, setPropPrice] = useState<string>("15000000");
  const [propArea, setPropArea] = useState("");
  const [propStatus, setPropStatus] = useState<string>("draft");
  const [propDescription, setPropDescription] = useState("");
  const [propBedrooms, setPropBedrooms] = useState<string>("");
  const [propBathrooms, setPropBathrooms] = useState<string>("");
  const [propHasGas, setPropHasGas] = useState<boolean>(true);
  const [propHasElectricity, setPropHasElectricity] = useState<boolean>(true);
  const [propUtilityIssues, setPropUtilityIssues] = useState("");
  const [customValues, setCustomValues] = useState<Record<string, any>>({});

  const openCreateModal = () => {
    setEditingProperty(null);
    setPropTitle("");
    setPropPrice("15000000");
    setPropArea("DHA Phase 5, Lahore");
    setPropStatus("draft");
    setPropDescription("");
    setPropBedrooms("");
    setPropBathrooms("");
    setPropHasGas(true);
    setPropHasElectricity(true);
    setPropUtilityIssues("");

    const initialCustom: Record<string, any> = {};
    for (const field of customSchemaFields) {
      if (field.field_type === "multi_select") {
        initialCustom[field.name] = Array.isArray(field.default_value)
          ? field.default_value
          : [];
      } else if (field.default_value !== null && field.default_value !== undefined) {
        initialCustom[field.name] = field.default_value;
      } else if (field.field_type === "boolean") {
        initialCustom[field.name] = false;
      } else if (field.field_type === "select" && field.options.length > 0) {
        initialCustom[field.name] = field.options[0];
      } else {
        initialCustom[field.name] = "";
      }
    }
    setCustomValues(initialCustom);
    setIsFormModalOpen(true);
  };

  const openEditModal = (p: UIPropertyItem) => {
    setEditingProperty(p);
    setPropTitle(p.title);
    setPropPrice(p.price !== null && p.price !== undefined ? String(p.price) : "");
    setPropArea(p.area || "");
    setPropStatus(p.status || "draft");
    setPropDescription(p.description || "");
    setPropBedrooms(p.bedrooms !== null && p.bedrooms !== undefined ? String(p.bedrooms) : "");
    setPropBathrooms(p.bathrooms !== null && p.bathrooms !== undefined ? String(p.bathrooms) : "");
    setPropHasGas(p.has_gas ?? true);
    setPropHasElectricity(p.has_electricity ?? true);
    setPropUtilityIssues(p.utility_issues || "");
    setCustomValues({ ...(p.custom_fields || {}) });
    setIsFormModalOpen(true);
  };

  const handleSaveProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propTitle.trim()) return;

    const cleanedCustom: Record<string, any> = {};
    for (const [k, v] of Object.entries(customValues)) {
      const fieldDef = customSchemaFields.find((f) => f.name === k);
      if (fieldDef?.field_type === "multi_select") {
        if (Array.isArray(v) && v.length > 0) {
          cleanedCustom[k] = v;
        }
        continue;
      }
      if (v !== "" && v !== undefined && v !== null) {
        if (fieldDef?.field_type === "number") {
          cleanedCustom[k] = Number(v);
        } else {
          cleanedCustom[k] = v;
        }
      }
    }

    const payload = {
      title: propTitle.trim(),
      price: propPrice ? Number(propPrice) : null,
      area: propArea.trim() || null,
      status: propStatus,
      description: propDescription.trim() || null,
      bedrooms: propBedrooms !== "" ? Number(propBedrooms) : null,
      bathrooms: propBathrooms !== "" ? Number(propBathrooms) : null,
      has_gas: propHasGas,
      has_electricity: propHasElectricity,
      utility_issues: propUtilityIssues.trim() || null,
      custom_fields: cleanedCustom,
    };

    try {
      if (editingProperty) {
        const res = await updatePropMutation.mutateAsync({ id: editingProperty.id, payload });
        if (isPendingApprovalResponse(res)) {
          showToast({
            type: "info",
            title: `Update Held for Approval (${res.approval_code})`,
            message: res.message,
          });
        } else {
          showToast({
            type: "success",
            title: "Property Updated",
            message: `"${payload.title}" saved successfully.`,
          });
        }
      } else {
        const res = await createPropMutation.mutateAsync(payload);
        if (isPendingApprovalResponse(res)) {
          showToast({
            type: "info",
            title: `Submitted for Approval (${res.approval_code})`,
            message: res.message,
          });
        } else {
          showToast({
            type: "success",
            title: "Property Created",
            message: `"${payload.title}" added (${payload.status}).`,
          });
        }
      }
      setIsFormModalOpen(false);
    } catch (err: any) {
      showToast({
        type: "error",
        title:
          err?.error_code === "QUOTA_EXCEEDED"
            ? "Active Listing Limit Reached"
            : editingProperty
            ? "Update Failed"
            : "Create Failed",
        message:
          err?.error_code === "QUOTA_EXCEEDED"
            ? `${err?.message || "Limit reached."} Submit CNIC verification in Settings (/settings#verification) to unlock 500 items.`
            : err?.message || "Check field validations and try again.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProperty) return;
    try {
      const res = await deletePropMutation.mutateAsync(deletingProperty.id);
      if (isPendingApprovalResponse(res)) {
        showToast({
          type: "info",
          title: `Delete Held for Approval (${res.approval_code})`,
          message: res.message,
        });
      } else {
        showToast({
          type: "success",
          title: "Property Deleted",
          message: `"${deletingProperty.title}" was removed.`,
        });
      }
      setDeletingProperty(null);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Delete Failed",
        message: err?.message || "Could not delete property.",
      });
    }
  };

  const filteredProperties = properties.filter((p) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      (p.area && p.area.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  });

  const filteredWholesale = MOCK_WHOLESALE_ITEMS.filter((w) => {
    const q = searchQuery.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.sku.toLowerCase().includes(q) ||
      w.category.toLowerCase().includes(q)
    );
  });

  const propertySource = properties[0]?.source || (isError ? "Blocked" : "Demo");

  const renderDynamicFieldInput = (field: UIFieldDefinition) => {
    const val = customValues[field.name];
    if (field.field_type === "boolean") {
      return (
        <label key={field.id} className="flex items-center gap-2 p-2.5 rounded-lg border border-theme-border bg-theme-page cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(val)}
            onChange={(e) => setCustomValues((prev) => ({ ...prev, [field.name]: e.target.checked }))}
            className="accent-theme-accent"
          />
          <span className="font-semibold text-text-primary">{field.label}</span>
          {field.is_required && <span className="text-theme-danger">*</span>}
        </label>
      );
    }

    if (field.field_type === "multi_select" && field.options.length > 0) {
      const selected: string[] = Array.isArray(val)
        ? val.map(String)
        : typeof val === "string" && val
        ? [val]
        : [];
      return (
        <div key={field.id} className="sm:col-span-2">
          <label className="block font-semibold text-text-primary mb-1.5">
            {field.label} {field.is_required && <span className="text-theme-danger">*</span>}
          </label>
          <div className="flex flex-wrap gap-2">
            {field.options.map((opt) => {
              const checked = selected.includes(opt);
              return (
                <label
                  key={opt}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition ${
                    checked
                      ? "border-theme-accent bg-theme-accent/15 text-theme-accent font-semibold"
                      : "border-theme-border bg-theme-page text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selected, opt]
                        : selected.filter((item) => item !== opt);
                      setCustomValues((prev) => ({ ...prev, [field.name]: next }));
                    }}
                    className="accent-theme-accent"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
        </div>
      );
    }

    if (field.field_type === "select" && field.options.length > 0) {
      return (
        <div key={field.id}>
          <label className="block font-semibold text-text-primary mb-1">
            {field.label} {field.is_required && <span className="text-theme-danger">*</span>}
          </label>
          <select
            value={val ?? ""}
            required={field.is_required}
            onChange={(e) => setCustomValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
          >
            <option value="">Select {field.label}...</option>
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div key={field.id}>
        <label className="block font-semibold text-text-primary mb-1">
          {field.label} {field.is_required && <span className="text-theme-danger">*</span>}
        </label>
        <input
          type={field.field_type === "number" ? "number" : field.field_type === "date" ? "date" : "text"}
          required={field.is_required}
          value={val ?? ""}
          onChange={(e) => setCustomValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
        />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
              Multi-Domain Catalog
            </span>
            <SourceBadge
              status={domainView === "real_estate" ? propertySource : "Demo"}
              size="sm"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Inventory & Entity Management
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Schema-driven property CRUD synchronized with PostgreSQL relational columns & JSONB custom fields.
          </p>
        </div>

        {domainView === "real_estate" && (
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1.5 transition shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property Listing</span>
          </button>
        )}
      </div>

      {/* Domain Switcher Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-2 rounded-2xl bg-theme-secondary/20 border border-theme-border">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDomainView("real_estate")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              domainView === "real_estate"
                ? "bg-theme-card text-text-primary shadow-xs border border-theme-border"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-theme-accent" />
            <span>Real Estate Properties</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-theme-secondary font-mono">
              {filteredProperties.length}
            </span>
          </button>

          <button
            onClick={() => setDomainView("wholesale")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              domainView === "wholesale"
                ? "bg-theme-card text-text-primary shadow-xs border border-theme-border"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <Boxes className="w-3.5 h-3.5 text-theme-success" />
            <span>Wholesale FMCG Goods</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-theme-warning/20 text-theme-warning font-semibold">
              Demo Preview
            </span>
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              domainView === "real_estate"
                ? "Search title, area, description..."
                : "Search SKU, product name..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-theme-page border border-theme-border text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-theme-accent"
          />
        </div>
      </div>

      {/* Real Estate Status + Backend Filters Bar */}
      {domainView === "real_estate" && (
        <div className="p-3.5 rounded-2xl border border-theme-border bg-theme-card shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", ...PROPERTY_STATUS_VALUES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPageOffset(0);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition border ${
                    statusFilter === st
                      ? "bg-theme-accent text-white border-theme-accent"
                      : "bg-theme-page text-text-secondary border-theme-border hover:text-text-primary"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-text-secondary hidden sm:inline" />
              <input
                type="text"
                placeholder="Filter area (e.g. DHA)"
                value={areaFilter}
                onChange={(e) => {
                  setAreaFilter(e.target.value);
                  setPageOffset(0);
                }}
                className="w-36 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page text-text-primary focus:outline-none focus:border-theme-accent"
              />
              <input
                type="number"
                placeholder="Min PKR"
                value={minPriceFilter}
                onChange={(e) => {
                  setMinPriceFilter(e.target.value);
                  setPageOffset(0);
                }}
                className="w-28 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
              />
              <input
                type="number"
                placeholder="Max PKR"
                value={maxPriceFilter}
                onChange={(e) => {
                  setMaxPriceFilter(e.target.value);
                  setPageOffset(0);
                }}
                className="w-28 px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page text-text-primary font-mono focus:outline-none focus:border-theme-accent"
              />
            </div>
          </div>
        </div>
      )}

      {/* REAL ESTATE TABLE VIEW */}
      {domainView === "real_estate" && (
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm overflow-hidden">
          {isLoading ? (
            <TableSkeleton rows={5} />
          ) : isError ? (
            <div className="p-6">
              <ErrorState
                title="Could Not Load Properties"
                message={error?.message}
                onRetry={() => refetch()}
                onUseDemo={() => setDemoMode(true)}
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] tracking-wider font-bold">
                    <tr>
                      <th className="px-4 py-3">Property Title</th>
                      <th className="px-4 py-3">Location / Area</th>
                      <th className="px-4 py-3">Price (PKR with Lac/Cr)</th>
                      <th className="px-4 py-3">Dynamic Schema Attributes</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-theme-border/60">
                    {filteredProperties.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-text-secondary">
                          No matching properties found. Try adjusting filters or add a new listing.
                        </td>
                      </tr>
                    ) : (
                      filteredProperties.map((p) => (
                        <tr key={p.id} className="hover:bg-theme-secondary/20 transition">
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-text-primary">{p.title}</div>
                            {p.description && (
                              <div className="text-[11px] text-text-secondary line-clamp-1 mt-0.5">
                                {p.description}
                              </div>
                            )}
                            {(p.bedrooms !== null && p.bedrooms !== undefined) ||
                            (p.bathrooms !== null && p.bathrooms !== undefined) ? (
                              <div className="flex items-center gap-3 mt-1 text-[10px] text-text-secondary">
                                {p.bedrooms !== null && p.bedrooms !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <BedDouble className="w-3 h-3" /> {p.bedrooms} Beds
                                  </span>
                                )}
                                {p.bathrooms !== null && p.bathrooms !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <Bath className="w-3 h-3" /> {p.bathrooms} Baths
                                  </span>
                                )}
                              </div>
                            ) : null}
                          </td>

                          <td className="px-4 py-3.5 text-text-secondary">
                            <span className="flex items-center gap-1 font-medium text-text-primary">
                              <MapPin className="w-3.5 h-3.5 text-theme-accent shrink-0" />
                              {p.area || "N/A"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 font-extrabold text-theme-accent font-mono text-sm">
                            {formatPKR(p.price)}
                          </td>

                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {p.custom_fields &&
                                Object.entries(p.custom_fields).map(([k, v]) => (
                                  <span
                                    key={k}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-theme-secondary border border-theme-border text-text-secondary"
                                  >
                                    {k}: {Array.isArray(v) ? v.join(", ") : String(v)}
                                  </span>
                                ))}
                            </div>
                          </td>

                          <td className="px-4 py-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${getStatusBadgeClass(
                                p.status
                              )}`}
                            >
                              {p.status}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingProperty(p)}
                                className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-text-primary hover:bg-theme-secondary transition"
                                title="View property details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-accent hover:border-theme-accent transition"
                                title="Edit property"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingProperty(p)}
                                className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-danger hover:border-theme-danger transition"
                                title="Delete property"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              {statusFilter !== "all" && (
                <div className="px-4 py-3 border-t border-theme-border flex items-center justify-between text-xs text-text-secondary">
                  <span>
                    Showing{" "}
                    {filteredProperties.length === 0 ? 0 : pageOffset + 1} –{" "}
                    {pageOffset + filteredProperties.length}
                    {paginationMeta ? ` of ${paginationMeta.total}` : ""}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pageOffset === 0}
                      onClick={() => setPageOffset((prev) => Math.max(0, prev - PAGE_LIMIT))}
                      className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page hover:border-theme-accent disabled:opacity-40 flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={
                        paginationMeta
                          ? !paginationMeta.has_more
                          : properties.length < PAGE_LIMIT
                      }
                      onClick={() => setPageOffset((prev) => prev + PAGE_LIMIT)}
                      className="px-2.5 py-1 rounded-lg border border-theme-border bg-theme-page hover:border-theme-accent disabled:opacity-40 flex items-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* WHOLESALE TABLE VIEW (PREVIEW) */}
      {domainView === "wholesale" && (
        <div className="rounded-2xl border border-theme-border bg-theme-card shadow-sm overflow-hidden">
          <div className="p-3 bg-theme-warning/10 border-b border-theme-border text-xs text-theme-warning flex items-center justify-between">
            <span>Wholesale FMCG Inventory — Preview demonstration mode backed by mock adapter.</span>
            <SourceBadge status="Demo" size="sm" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="px-4 py-3">Product Name & SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Unit Price (PKR)</th>
                  <th className="px-4 py-3">Warehouse Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border/60">
                {filteredWholesale.map((w) => (
                  <tr key={w.id} className="hover:bg-theme-secondary/20 transition">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-text-primary">{w.name}</div>
                      <div className="text-[10px] font-mono text-text-secondary">{w.sku}</div>
                    </td>
                    <td className="px-4 py-3.5 text-text-secondary">{w.category}</td>
                    <td className="px-4 py-3.5 font-bold font-mono text-text-primary">
                      {w.quantity.toLocaleString()} {w.unit}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-theme-accent font-mono">
                      {formatPKR(w.unit_price)}
                    </td>
                    <td className="px-4 py-3.5 text-text-secondary font-mono">{w.warehouse_location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Property Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingProperty ? "Edit Property Listing" : "Create New Property Listing"}
        description="Core relational attributes plus dynamic schema fields defined on /domains."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveProperty} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Property Listing Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 10 Marla Commercial Plot - DHA Phase 5"
              value={propTitle}
              onChange={(e) => setPropTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Demand Price (PKR)
              </label>
              <input
                type="number"
                value={propPrice}
                onChange={(e) => setPropPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent font-mono"
              />
              {propPrice && (
                <span className="text-[10px] text-theme-accent mt-0.5 block font-mono">
                  {formatPKR(Number(propPrice))}
                </span>
              )}
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Location / Area
              </label>
              <input
                type="text"
                placeholder="DHA Phase 5, Lahore"
                value={propArea}
                onChange={(e) => setPropArea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Lifecycle Status
              </label>
              <select
                value={propStatus}
                onChange={(e) => setPropStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary capitalize focus:outline-none focus:border-theme-accent"
              >
                {PROPERTY_STATUS_VALUES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-text-primary mb-1">Bedrooms</label>
              <input
                type="number"
                min={0}
                value={propBedrooms}
                onChange={(e) => setPropBedrooms(e.target.value)}
                placeholder="e.g. 5"
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">Bathrooms</label>
              <input
                type="number"
                min={0}
                value={propBathrooms}
                onChange={(e) => setPropBathrooms(e.target.value)}
                placeholder="e.g. 6"
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>

            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={propHasGas}
                onChange={(e) => setPropHasGas(e.target.checked)}
                className="accent-theme-accent"
              />
              <span className="font-semibold text-text-primary">Has Gas</span>
            </label>

            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={propHasElectricity}
                onChange={(e) => setPropHasElectricity(e.target.checked)}
                className="accent-theme-accent"
              />
              <span className="font-semibold text-text-primary">Has Electricity</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-text-primary mb-1">Description</label>
            <textarea
              rows={2}
              value={propDescription}
              onChange={(e) => setPropDescription(e.target.value)}
              placeholder="Prime plot / villa highlights..."
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Utility Issues (Optional)
            </label>
            <input
              type="text"
              value={propUtilityIssues}
              onChange={(e) => setPropUtilityIssues(e.target.value)}
              placeholder="e.g. Low gas pressure in winter"
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          {/* Dynamic Schema Custom Fields */}
          {customSchemaFields.length > 0 && (
            <div className="pt-3 border-t border-theme-border space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-theme-accent">
                Dynamic Schema Fields (JSONB)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customSchemaFields.map((field) => renderDynamicFieldInput(field))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-3.5 py-2 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createPropMutation.isPending || updatePropMutation.isPending}
              className="px-4 py-2 rounded-lg bg-theme-accent text-white text-xs font-semibold hover:opacity-90 shadow-sm disabled:opacity-50"
            >
              {createPropMutation.isPending || updatePropMutation.isPending
                ? "Saving..."
                : editingProperty
                ? "Save Changes"
                : "Create Listing"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={Boolean(viewingProperty)}
        onClose={() => setViewingProperty(null)}
        title={viewingProperty?.title || "Property Details"}
        maxWidth="lg"
      >
        {viewingProperty && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-theme-page border border-theme-border">
              <div>
                <div className="text-[10px] uppercase text-text-secondary">Asking Demand</div>
                <div className="text-lg font-extrabold text-theme-accent font-mono">
                  {formatPKR(viewingProperty.price)}
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClass(
                  viewingProperty.status
                )}`}
              >
                {viewingProperty.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-theme-border bg-theme-page">
                <div className="text-[10px] uppercase text-text-secondary">Area / Location</div>
                <div className="font-bold text-text-primary mt-0.5">{viewingProperty.area || "N/A"}</div>
              </div>
              <div className="p-3 rounded-xl border border-theme-border bg-theme-page">
                <div className="text-[10px] uppercase text-text-secondary">Utilities</div>
                <div className="flex items-center gap-3 mt-1 font-semibold">
                  <span className="flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-theme-accent" />
                    Gas: {viewingProperty.has_gas ? "Yes" : "No"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-theme-success" />
                    Elec: {viewingProperty.has_electricity ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            {viewingProperty.description && (
              <div className="p-3 rounded-xl border border-theme-border bg-theme-page">
                <div className="text-[10px] uppercase text-text-secondary mb-1">Description</div>
                <p className="text-text-primary leading-relaxed">{viewingProperty.description}</p>
              </div>
            )}

            <div className="p-3 rounded-xl border border-theme-border bg-theme-page">
              <div className="text-[10px] uppercase text-text-secondary mb-2">
                Custom Attributes (JSONB)
              </div>
              {Object.keys(viewingProperty.custom_fields || {}).length === 0 ? (
                <div className="text-text-secondary">No custom attributes recorded.</div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(viewingProperty.custom_fields).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-2 py-1 rounded-md bg-theme-secondary border border-theme-border font-mono"
                    >
                      {k}: <b>{Array.isArray(v) ? v.join(", ") : String(v)}</b>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="text-[10px] font-mono text-text-secondary">
              ID: {viewingProperty.id}
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingProperty)}
        onClose={() => setDeletingProperty(null)}
        title="Delete Property Listing"
        maxWidth="sm"
      >
        {deletingProperty && (
          <div className="space-y-4 text-xs">
            <p className="text-text-secondary leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-text-primary">{deletingProperty.title}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
              <button
                type="button"
                onClick={() => setDeletingProperty(null)}
                className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold text-text-primary hover:bg-theme-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletePropMutation.isPending}
                className="px-4 py-2 rounded-lg bg-theme-danger text-white font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {deletePropMutation.isPending ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
