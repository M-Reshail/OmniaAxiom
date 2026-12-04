"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchFieldsReal, createFieldReal, updateFieldReal, deleteFieldReal } from "./real";
import { fetchFieldsMock, createFieldMock, updateFieldMock, deleteFieldMock } from "./mock";
import { adaptFieldDefinition } from "./adapter";
import { UIFieldDefinition, FieldDefinitionCreate, FieldDefinitionUpdate } from "./schema";

export function useFields(domain = "real_estate", entityType = "property", forceMock = false) {
  const useMock = forceMock || isMockEnabled("fields");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIFieldDefinition[], Error>({
    queryKey: ["fields", domain, entityType, useMock],
    queryFn: async () => {
      try {
        const raw = useMock
          ? await fetchFieldsMock(domain, entityType)
          : await fetchFieldsReal(domain, entityType);
        return raw.map((f) => adaptFieldDefinition(f, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchFieldsMock(domain, entityType);
        return mockRaw.map((f) => adaptFieldDefinition(f, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useCreateField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: FieldDefinitionCreate) => {
      const useMock = isMockEnabled("fields");
      return useMock ? createFieldMock(payload) : createFieldReal(payload);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["fields", vars.domain, vars.entity_type] });
    },
  });
}

export function useUpdateField(domain = "real_estate", entityType = "property") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ fieldId, payload }: { fieldId: string; payload: FieldDefinitionUpdate }) => {
      const useMock = isMockEnabled("fields");
      return useMock ? updateFieldMock(fieldId, payload) : updateFieldReal(fieldId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fields", domain, entityType] });
    },
  });
}

export function useDeleteField(domain = "real_estate", entityType = "property") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fieldId: string) => {
      const useMock = isMockEnabled("fields");
      return useMock ? deleteFieldMock(fieldId) : deleteFieldReal(fieldId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fields", domain, entityType] });
    },
  });
}
