import {
  FieldDefinitionResponse,
  FieldDefinitionCreate,
  FieldDefinitionUpdate,
} from "./schema";

const MOCK_SYSTEM_FIELDS: FieldDefinitionResponse[] = [
  {
    id: "f-01",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    entity_type: "property",
    name: "plot_size",
    label: "Plot Size (Marla / Kanal)",
    field_type: "select",
    is_required: true,
    is_system: true,
    options: ["5 Marla", "10 Marla", "1 Kanal", "2 Kanal"],
    validation_rules: {},
    default_value: "10 Marla",
    display_order: 1,
  },
  {
    id: "f-02",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    entity_type: "property",
    name: "block",
    label: "Sector / Block",
    field_type: "text",
    is_required: true,
    is_system: true,
    options: [],
    validation_rules: {},
    default_value: null,
    display_order: 2,
  },
  {
    id: "f-03",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    entity_type: "property",
    name: "has_gas",
    label: "Gas Connection Installed",
    field_type: "boolean",
    is_required: false,
    is_system: true,
    options: [],
    validation_rules: {},
    default_value: true,
    display_order: 3,
  },
  {
    id: "f-04",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    domain: "real_estate",
    entity_type: "property",
    name: "possession_status",
    label: "Possession Handover",
    field_type: "select",
    is_required: false,
    is_system: false,
    options: ["Immediate", "Within 6 Months", "Non-Possession"],
    validation_rules: {},
    default_value: "Immediate",
    display_order: 4,
  },
];

let inMemoryFields = [...MOCK_SYSTEM_FIELDS];

export async function fetchFieldsMock(
  domain = "real_estate",
  entityType = "property"
): Promise<FieldDefinitionResponse[]> {
  return inMemoryFields.filter(
    (f) => f.domain === domain && f.entity_type === entityType
  );
}

export async function createFieldMock(
  payload: FieldDefinitionCreate,
  tenantId = "11111111-1111-1111-1111-111111111111"
): Promise<FieldDefinitionResponse> {
  const created: FieldDefinitionResponse = {
    id: `f-${Date.now()}`,
    tenant_id: tenantId,
    domain: payload.domain,
    entity_type: payload.entity_type,
    name: payload.name,
    label: payload.label,
    field_type: payload.field_type,
    is_required: payload.is_required,
    is_system: false,
    options: payload.options || [],
    validation_rules: payload.validation_rules || {},
    default_value: payload.default_value ?? null,
    display_order: payload.display_order || inMemoryFields.length + 1,
  };
  inMemoryFields.push(created);
  return created;
}

export async function updateFieldMock(
  fieldId: string,
  payload: FieldDefinitionUpdate
): Promise<FieldDefinitionResponse> {
  const idx = inMemoryFields.findIndex((f) => f.id === fieldId);
  if (idx === -1) throw new Error(`Field ${fieldId} not found`);
  const existing = inMemoryFields[idx];
  const updated: FieldDefinitionResponse = {
    ...existing,
    label: payload.label ?? existing.label,
    field_type: existing.is_system ? existing.field_type : payload.field_type ?? existing.field_type,
    is_required: payload.is_required ?? existing.is_required,
    options: payload.options ?? existing.options,
    validation_rules: payload.validation_rules ?? existing.validation_rules,
    default_value: payload.default_value !== undefined ? payload.default_value : existing.default_value,
    display_order: payload.display_order ?? existing.display_order,
  };
  inMemoryFields[idx] = updated;
  return updated;
}

export async function deleteFieldMock(
  fieldId: string
): Promise<{ success: boolean; message: string }> {
  const target = inMemoryFields.find((f) => f.id === fieldId);
  if (target?.is_system) {
    throw new Error("System fields cannot be deleted.");
  }
  inMemoryFields = inMemoryFields.filter((f) => f.id !== fieldId);
  return { success: true, message: `Field '${fieldId}' deleted successfully.` };
}
