"use client";

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import {
  useFields,
  useCreateField,
  useUpdateField,
  useDeleteField,
} from "../../lib/api/fields/hooks";
import { FieldTypeChoice, UIFieldDefinition } from "../../lib/api/fields/schema";
import { SourceBadge } from "../../components/common/SourceBadge";
import { ErrorState } from "../../components/common/ErrorState";
import { TableSkeleton } from "../../components/common/Skeleton";
import { Modal } from "../../components/common/Modal";
import {
  Building2,
  Boxes,
  Stethoscope,
  Car,
  ShoppingCart,
  Sliders,
  Plus,
  CheckCircle2,
  Pencil,
  Trash2,
  Lock,
} from "lucide-react";

interface DomainMetaDef {
  id: string;
  name: string;
  display_name: string;
  description: string;
  entity_type: string;
  status: "implemented" | "preview" | "roadmap";
  icon: React.ElementType;
  supported_workflows: string[];
  sample_prompt_urdu: string;
  sample_prompt_english: string;
}

const DOMAIN_METAS: DomainMetaDef[] = [
  {
    id: "real_estate",
    name: "real_estate",
    display_name: "Real Estate & Housing",
    description: "Multi-tenant property inventory, plot boundaries, visits, dealer coordination.",
    entity_type: "property",
    status: "implemented",
    icon: Building2,
    supported_workflows: [
      "Property Inventory Addition & Price Updates",
      "Parameter Extraction (Marla, Block, Price, Sector)",
      "Site Visit Scheduling with Dealers via RFC 5545",
      "Buyer Preference Memory & Intent Recall",
    ],
    sample_prompt_urdu: "5 marla plot DHA phase 5 mein add karo, demand 1.5 crore.",
    sample_prompt_english: "Schedule a visit for DHA Phase 6 villa tomorrow at 3 PM with Usman.",
  },
  {
    id: "wholesale",
    name: "wholesale",
    display_name: "Wholesale & FMCG Distribution",
    description: "Bulk inventory counts, minimum order quantity rules, warehouse pickup invoices.",
    entity_type: "product",
    status: "preview",
    icon: Boxes,
    supported_workflows: [
      "FMCG Stock Level Inquiries & Bulk Reorders",
      "Multi-Unit Conversions (Cartons, Crates, Litres)",
      "Automated Warehouse Dispatch Note Generation",
    ],
    sample_prompt_urdu: "Pepsi 1.5 litre ki 200 bottles inventory mein add kar do.",
    sample_prompt_english: "Check stock for Shan Biryani Masala 50g carton pack.",
  },
  {
    id: "healthcare",
    name: "healthcare",
    display_name: "Medical Clinics & Healthcare",
    description: "Doctor slot booking, diagnostic service queries, prescription re-fills.",
    entity_type: "appointment",
    status: "preview",
    icon: Stethoscope,
    supported_workflows: [
      "Specialist Appointment Slot Allocation",
      "Symptom-based Department Triage",
      "Lab Test Booking & Diagnostic Inquiries",
    ],
    sample_prompt_urdu: "Dr. Tariq ke saath kal shaam 6 baje appointment book karo.",
    sample_prompt_english: "Is blood sugar test available at the clinic on Sunday?",
  },
  {
    id: "automotive",
    name: "automotive",
    display_name: "Automotive Fleet & Dealerships",
    description: "Vehicle inventory, mileage tracking, test drive booking, inspection notes.",
    entity_type: "vehicle",
    status: "preview",
    icon: Car,
    supported_workflows: [
      "Vehicle Make, Model, Mileage Parameter Matching",
      "Dealership Showroom Test Drive Scheduling",
      "Auction Sheet / Inspection Verification",
    ],
    sample_prompt_urdu: "Toyota Corolla 2022 model white color inventory mein check karo.",
    sample_prompt_english: "Book test drive for Honda Civic Oriel this Friday.",
  },
  {
    id: "retail",
    name: "retail",
    display_name: "Retail & E-Commerce",
    description: "Catalog discovery, order tracking, returns, discount coupons.",
    entity_type: "order",
    status: "roadmap",
    icon: ShoppingCart,
    supported_workflows: [
      "Conversational Product Search via Roman Urdu",
      "Order Delivery Status via WhatsApp",
      "Return Request Initiation",
    ],
    sample_prompt_urdu: "Mera parcel track karo order number #9021.",
    sample_prompt_english: "Find men's cotton formal shirts in medium size under PKR 3,000.",
  },
];

type FieldPrivacyChoice = "auto" | "private" | "visible";

function privacyOf(rules?: Record<string, any> | null): FieldPrivacyChoice {
  if (rules?.internal === true) return "private";
  if (rules?.internal === false) return "visible";
  return "auto";
}

function rulesWithPrivacy(
  rules: Record<string, any> | null | undefined,
  privacy: FieldPrivacyChoice,
  targetEntity?: string
): Record<string, any> {
  const out: Record<string, any> = { ...(rules || {}) };
  delete out.internal;
  if (privacy !== "auto") {
    out.internal = privacy === "private";
  }
  if (targetEntity !== undefined) {
    if (targetEntity.trim()) {
      out.target_entity_type = targetEntity.trim();
    } else {
      delete out.target_entity_type;
    }
  }
  return out;
}

export default function DomainsPage() {
  const { setDemoMode } = useApp();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [selectedDomain, setSelectedDomain] = useState<DomainMetaDef>(DOMAIN_METAS[0]);
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<UIFieldDefinition | null>(null);
  const [deletingField, setDeletingField] = useState<UIFieldDefinition | null>(null);

  const {
    data: fields = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useFields(selectedDomain.id, selectedDomain.entity_type);

  const createFieldMutation = useCreateField();
  const updateFieldMutation = useUpdateField(selectedDomain.id, selectedDomain.entity_type);
  const deleteFieldMutation = useDeleteField(selectedDomain.id, selectedDomain.entity_type);

  // Form State
  const [fieldName, setFieldName] = useState("");
  const [fieldLabel, setFieldLabel] = useState("");
  const [fieldType, setFieldType] = useState<FieldTypeChoice>("text");
  const [fieldOptionsCsv, setFieldOptionsCsv] = useState("");
  const [fieldTargetEntity, setFieldTargetEntity] = useState("");
  const [fieldPrivacy, setFieldPrivacy] = useState<FieldPrivacyChoice>("auto");
  const [defaultValue, setDefaultValue] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isRequired, setIsRequired] = useState(false);

  const fieldsSource = fields[0]?.source || (isError ? "Blocked" : "Demo");
  const canEditSchema =
    !isAuthenticated || fieldsSource !== "Live" || user.role === "owner";

  const openAddModal = () => {
    setEditingField(null);
    setFieldName("");
    setFieldLabel("");
    setFieldType("text");
    setFieldOptionsCsv("");
    setFieldTargetEntity("");
    setFieldPrivacy("auto");
    setDefaultValue("");
    setDisplayOrder(fields.length + 1);
    setIsRequired(false);
    setIsFieldModalOpen(true);
  };

  const openEditModal = (f: UIFieldDefinition) => {
    setEditingField(f);
    setFieldName(f.name);
    setFieldLabel(f.label);
    setFieldType((f.field_type as FieldTypeChoice) || "text");
    setFieldOptionsCsv((f.options || []).join(", "));
    setFieldTargetEntity(
      typeof f.validation_rules?.target_entity_type === "string"
        ? f.validation_rules.target_entity_type
        : ""
    );
    setFieldPrivacy(privacyOf(f.validation_rules));
    setDefaultValue(f.default_value !== null && f.default_value !== undefined ? String(f.default_value) : "");
    setDisplayOrder(f.display_order || 0);
    setIsRequired(f.is_required);
    setIsFieldModalOpen(true);
  };

  const handleSaveField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldLabel.trim()) return;

    const hasOptions = fieldType === "select" || fieldType === "multi_select";
    const parsedOptions = hasOptions
      ? fieldOptionsCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const validationRules = rulesWithPrivacy(
      editingField?.validation_rules,
      fieldPrivacy,
      !editingField && fieldType === "reference" ? fieldTargetEntity : undefined
    );

    try {
      if (editingField) {
        await updateFieldMutation.mutateAsync({
          fieldId: editingField.id,
          payload: {
            label: fieldLabel.trim(),
            field_type: editingField.is_system ? undefined : fieldType,
            is_required: isRequired,
            options: parsedOptions,
            validation_rules: validationRules,
            default_value: defaultValue.trim() || null,
            display_order: Number(displayOrder) || 0,
          },
        });
        showToast({
          type: "success",
          title: "Field Updated",
          message: `"${fieldLabel.trim()}" updated.`,
        });
      } else {
        if (!fieldName.trim()) return;
        await createFieldMutation.mutateAsync({
          domain: selectedDomain.id,
          entity_type: selectedDomain.entity_type,
          name: fieldName.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
          label: fieldLabel.trim(),
          field_type: fieldType,
          is_required: isRequired,
          options: parsedOptions,
          validation_rules: Object.keys(validationRules).length > 0 ? validationRules : undefined,
          default_value: defaultValue.trim() || undefined,
          display_order: Number(displayOrder) || fields.length + 1,
        });
        showToast({
          type: "success",
          title: "Field Added",
          message: `"${fieldLabel.trim()}" registered on ${selectedDomain.display_name}.`,
        });
      }
      setIsFieldModalOpen(false);
    } catch (err: any) {
      showToast({
        type: "error",
        title: editingField ? "Update Failed" : "Create Failed",
        message: err?.message || "Could not save field definition.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingField) return;
    try {
      await deleteFieldMutation.mutateAsync(deletingField.id);
      showToast({
        type: "success",
        title: "Field Deleted",
        message: `"${deletingField.label}" removed from schema.`,
      });
      setDeletingField(null);
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Delete Failed",
        message: err?.message || "Could not delete field.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-theme-accent mb-1">
          Pluggable Architecture
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
          Domain Verticals & Dynamic Schema Registry
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1">
          Every vertical implements the <code>BaseDomain</code> contract with tenant-scoped custom
          JSONB fields managed via <code>/api/v1/fields</code>.
        </p>
      </div>

      {/* Domain Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {DOMAIN_METAS.map((domain) => {
          const isSelected = selectedDomain.id === domain.id;
          const Icon = domain.icon;

          return (
            <button
              key={domain.id}
              onClick={() => setSelectedDomain(domain)}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? "border-theme-accent bg-theme-card shadow-md ring-2 ring-theme-accent/20"
                  : "border-theme-border bg-theme-card/60 hover:border-theme-accent/40"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isSelected
                        ? "bg-theme-accent text-white"
                        : "bg-theme-secondary text-text-primary"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      domain.status === "implemented"
                        ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                        : domain.status === "preview"
                        ? "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
                        : "bg-theme-secondary text-text-secondary border-theme-border"
                    }`}
                  >
                    {domain.status === "implemented"
                      ? "Implemented"
                      : domain.status === "preview"
                      ? "Preview"
                      : "Roadmap"}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-text-primary mb-1">
                  {domain.display_name}
                </h3>
                <p className="text-[11px] text-text-secondary line-clamp-3 leading-relaxed">
                  {domain.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-theme-border/60 text-[10px] text-text-secondary font-mono flex items-center justify-between">
                <span>Entity: {domain.entity_type}</span>
                <span className="capitalize">{domain.status}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Domain Overview & Dynamic Schema Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Domain Spec & Conversational Examples */}
        <div className="lg:col-span-5 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-theme-accent tracking-wider">
                Domain Specification
              </span>
              <h2 className="text-base font-bold text-text-primary">
                {selectedDomain.display_name}
              </h2>
            </div>
            <span
              className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                selectedDomain.status === "implemented"
                  ? "bg-theme-success/15 text-theme-success border-theme-success/30"
                  : "bg-theme-warning/15 text-theme-warning border-theme-warning/30"
              }`}
            >
              {selectedDomain.status}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="font-bold text-text-primary block mb-1">
                Supported Agent Workflows:
              </span>
              <ul className="space-y-1 text-text-secondary">
                {selectedDomain.supported_workflows.map((wf, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-theme-success shrink-0" />
                    <span>{wf}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-theme-border/60 space-y-2">
              <span className="font-bold text-text-primary block">
                Natural Language Instructions (WhatsApp):
              </span>

              <div className="p-2.5 rounded-xl bg-theme-page border border-theme-border">
                <div className="text-[10px] text-theme-accent font-semibold mb-0.5">
                  Roman Urdu Example:
                </div>
                <div className="text-text-primary font-medium italic">
                  &ldquo;{selectedDomain.sample_prompt_urdu}&rdquo;
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-theme-page border border-theme-border">
                <div className="text-[10px] text-theme-accent font-semibold mb-0.5">
                  English Example:
                </div>
                <div className="text-text-primary font-medium italic">
                  &ldquo;{selectedDomain.sample_prompt_english}&rdquo;
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Dynamic Field Definitions */}
        <div className="lg:col-span-7 p-5 rounded-2xl border border-theme-border bg-theme-card shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-theme-accent" />
                  <span>Entity Schema Fields ({selectedDomain.entity_type})</span>
                </h2>
                <SourceBadge status={fieldsSource} size="sm" />
              </div>
              <p className="text-xs text-text-secondary mt-0.5">
                Dynamic fields are stored in PostgreSQL JSONB without altering tables.
              </p>
            </div>

            <button
              onClick={openAddModal}
              disabled={!canEditSchema}
              title={
                canEditSchema
                  ? "Add a custom field"
                  : "Only workspace owners can modify schema field definitions"
              }
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-theme-accent text-white hover:opacity-90 flex items-center gap-1 shadow-sm shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Field</span>
            </button>
          </div>

          {!canEditSchema && (
            <div className="p-2.5 rounded-xl border border-theme-warning/30 bg-theme-warning/10 text-[11px] text-text-secondary">
              Read-only schema view: only the workspace <strong>owner</strong> can add, edit, or
              delete custom field definitions (<code>OWNER_REQUIRED</code>).
            </div>
          )}

          {isLoading ? (
            <TableSkeleton rows={4} />
          ) : isError ? (
            <ErrorState
              title="Failed to Load Schema Fields"
              message={error?.message}
              onRetry={() => refetch()}
              onUseDemo={() => setDemoMode(true)}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-theme-secondary/20 border-b border-theme-border text-text-secondary uppercase text-[10px] font-bold">
                  <tr>
                    <th className="px-3 py-2.5">Field Key</th>
                    <th className="px-3 py-2.5">Label & Options</th>
                    <th className="px-3 py-2.5">Type</th>
                    <th className="px-3 py-2.5">Required</th>
                    <th className="px-3 py-2.5">Storage</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border/60">
                  {fields.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-text-secondary">
                        No fields configured for this vertical yet. Click &ldquo;Add Field&rdquo; to create one.
                      </td>
                    </tr>
                  ) : (
                    fields.map((f) => (
                      <tr key={f.id} className="hover:bg-theme-secondary/20">
                        <td className="px-3 py-2.5 font-mono font-bold text-text-primary">
                          {f.name}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="text-text-primary font-medium">{f.label}</div>
                          {f.options && f.options.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {f.options.map((opt) => (
                                <span
                                  key={opt}
                                  className="px-1.5 py-0.2 rounded text-[10px] bg-theme-page border border-theme-border text-text-secondary"
                                >
                                  {opt}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-theme-secondary text-text-primary font-mono text-[10px] border border-theme-border">
                              {f.field_type}
                            </span>
                            {privacyOf(f.validation_rules) === "private" && (
                              <span
                                className="px-1.5 py-0.5 rounded bg-theme-warning/15 text-theme-warning text-[10px] font-semibold border border-theme-warning/30"
                                title="Hidden from buyers"
                              >
                                Private
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          {f.is_required ? (
                            <span className="text-theme-danger font-bold text-[11px]">
                              Mandatory
                            </span>
                          ) : (
                            <span className="text-text-secondary text-[11px]">
                              Optional
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[10px] text-text-secondary">
                          {f.is_system ? (
                            <span className="inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" /> System
                            </span>
                          ) : (
                            "JSONB Slot"
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!canEditSchema}
                              onClick={() => openEditModal(f)}
                              className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-accent hover:border-theme-accent disabled:opacity-40 disabled:cursor-not-allowed transition"
                              title={canEditSchema ? "Edit field definition" : "Owner required to edit fields"}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!canEditSchema || f.is_system}
                              onClick={() => setDeletingField(f)}
                              className="p-1.5 rounded-lg border border-theme-border text-text-secondary hover:text-theme-danger hover:border-theme-danger disabled:opacity-40 disabled:cursor-not-allowed transition"
                              title={
                                !canEditSchema
                                  ? "Owner required to delete fields"
                                  : f.is_system
                                  ? "System fields cannot be deleted"
                                  : "Delete custom field"
                              }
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
          )}
        </div>
      </div>

      {/* Add / Edit Field Modal */}
      <Modal
        isOpen={isFieldModalOpen}
        onClose={() => setIsFieldModalOpen(false)}
        title={
          editingField
            ? `Edit Field: ${editingField.name}`
            : `Add Custom Field to ${selectedDomain.display_name}`
        }
      >
        <form onSubmit={handleSaveField} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Field Machine Name (Slot Key)
            </label>
            <input
              type="text"
              required
              disabled={Boolean(editingField)}
              placeholder="e.g. corner_plot, possession_status"
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page font-mono text-xs text-text-primary disabled:opacity-60 focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Form Label (UI Display Title)
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Corner Plot Facing Park"
              value={fieldLabel}
              onChange={(e) => setFieldLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Data Type
              </label>
              <select
                value={fieldType}
                disabled={Boolean(editingField?.is_system)}
                onChange={(e) => setFieldType(e.target.value as FieldTypeChoice)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary disabled:opacity-60 focus:outline-none focus:border-theme-accent"
              >
                <option value="text">String / Text</option>
                <option value="number">Numeric (Amount / Size)</option>
                <option value="boolean">Boolean (Yes / No)</option>
                <option value="select">Dropdown Select</option>
                <option value="multi_select">Multi-Select (Multiple Choices)</option>
                <option value="reference">Reference (Another Entity)</option>
                <option value="date">Date</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary font-mono focus:outline-none focus:border-theme-accent"
              />
            </div>
          </div>

          {(fieldType === "select" || fieldType === "multi_select") && (
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Allowed Options (comma-separated)
              </label>
              <input
                type="text"
                required={fieldType === "multi_select"}
                placeholder="Immediate, Within 6 Months, Non-Possession"
                value={fieldOptionsCsv}
                onChange={(e) => setFieldOptionsCsv(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>
          )}

          {fieldType === "reference" && (
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Referenced Entity Type
              </label>
              <input
                type="text"
                required={!editingField}
                disabled={Boolean(editingField)}
                placeholder="e.g. vendor"
                value={fieldTargetEntity}
                onChange={(e) => setFieldTargetEntity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs font-mono text-text-primary disabled:opacity-60 focus:outline-none focus:border-theme-accent"
              />
              <p className="text-[10px] text-text-secondary mt-1">
                Reference fields are supported on registered custom entity types.
              </p>
            </div>
          )}

          <div>
            <label className="block font-semibold text-text-primary mb-1">
              Buyer Visibility (WhatsApp Search &amp; Replies)
            </label>
            <select
              value={fieldPrivacy}
              onChange={(e) => setFieldPrivacy(e.target.value as FieldPrivacyChoice)}
              className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
            >
              <option value="auto">Automatic (sensitive names like contact/CNIC stay private)</option>
              <option value="private">Private (hidden from buyers)</option>
              <option value="visible">Visible to buyers</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block font-semibold text-text-primary mb-1">
                Default Value (Optional)
              </label>
              <input
                type="text"
                placeholder="Optional default"
                value={defaultValue}
                onChange={(e) => setDefaultValue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-theme-border bg-theme-page text-xs text-text-primary focus:outline-none focus:border-theme-accent"
              />
            </div>

            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="rounded border-theme-border text-theme-accent focus:ring-theme-accent"
              />
              <span className="text-text-primary font-medium">Is Mandatory Field</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-theme-border">
            <button
              type="button"
              onClick={() => setIsFieldModalOpen(false)}
              className="px-3.5 py-1.5 rounded-lg border border-theme-border text-xs font-semibold text-text-primary hover:bg-theme-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createFieldMutation.isPending || updateFieldMutation.isPending}
              className="px-4 py-1.5 rounded-lg bg-theme-accent text-white text-xs font-semibold hover:opacity-90 shadow-sm disabled:opacity-50"
            >
              {createFieldMutation.isPending || updateFieldMutation.isPending
                ? "Saving..."
                : editingField
                ? "Save Changes"
                : "Add Field Definition"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingField)}
        onClose={() => setDeletingField(null)}
        title="Delete Custom Field"
        maxWidth="sm"
      >
        {deletingField && (
          <div className="space-y-4 text-xs">
            <p className="text-text-secondary leading-relaxed">
              Delete field <code className="font-mono text-text-primary">{deletingField.name}</code>{" "}
              ({deletingField.label}) from <b>{selectedDomain.display_name}</b>?
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-theme-border">
              <button
                type="button"
                onClick={() => setDeletingField(null)}
                className="px-3.5 py-2 rounded-lg border border-theme-border font-semibold text-text-primary hover:bg-theme-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteFieldMutation.isPending}
                className="px-4 py-2 rounded-lg bg-theme-danger text-white font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {deleteFieldMutation.isPending ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
