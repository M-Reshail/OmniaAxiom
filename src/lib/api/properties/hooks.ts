"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, PaginationMeta, SourceStatus } from "../client";
import {
  fetchPropertiesPaginatedReal,
  fetchPropertiesReal,
  fetchPropertyByIdReal,
  createPropertyReal,
  updatePropertyReal,
  deletePropertyReal,
  PropertyQueryFilters,
} from "./real";
import {
  fetchPropertiesMock,
  fetchPropertyByIdMock,
  createPropertyMock,
  updatePropertyMock,
  deletePropertyMock,
} from "./mock";
import { adaptPropertyItem } from "./adapter";
import { UIPropertyItem, PropertyCreateRequest, PropertyUpdateRequest } from "./schema";

export interface UIPropertiesPage {
  items: UIPropertyItem[];
  pagination: PaginationMeta | null;
  source: SourceStatus;
}

export function usePropertiesPage(filters: PropertyQueryFilters = {}, forceMock = false) {
  const useMock = forceMock || isMockEnabled("properties");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIPropertiesPage, Error>({
    queryKey: ["properties-page", filters, useMock],
    queryFn: async () => {
      try {
        if (useMock) {
          const mockRaw = await fetchPropertiesMock(filters);
          return {
            items: mockRaw.map((p) => adaptPropertyItem(p, "Demo")),
            pagination: null,
            source: "Demo",
          };
        }
        const { items, pagination } = await fetchPropertiesPaginatedReal(filters);
        return {
          items: items.map((p) => adaptPropertyItem(p, source)),
          pagination,
          source,
        };
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchPropertiesMock(filters);
        return {
          items: mockRaw.map((p) => adaptPropertyItem(p, "Demo")),
          pagination: null,
          source: "Demo",
        };
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useProperties(filters: PropertyQueryFilters = {}, forceMock = false) {
  const useMock = forceMock || isMockEnabled("properties");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIPropertyItem[], Error>({
    queryKey: ["properties", filters, useMock],
    queryFn: async () => {
      try {
        const raw = useMock
          ? await fetchPropertiesMock(filters)
          : await fetchPropertiesReal(filters);
        return raw.map((p) => adaptPropertyItem(p, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchPropertiesMock(filters);
        return mockRaw.map((p) => adaptPropertyItem(p, "Demo"));
      }
    },
    staleTime: 1000 * 30,
  });
}

export function useProperty(propertyId: string, forceMock = false) {
  const useMock = forceMock || isMockEnabled("properties");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIPropertyItem, Error>({
    queryKey: ["property", propertyId, useMock],
    queryFn: async () => {
      if (!propertyId) throw new Error("Property ID required");
      try {
        const raw = useMock
          ? await fetchPropertyByIdMock(propertyId)
          : await fetchPropertyByIdReal(propertyId);
        return adaptPropertyItem(raw, source);
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchPropertyByIdMock(propertyId);
        return adaptPropertyItem(mockRaw, "Demo");
      }
    },
    enabled: Boolean(propertyId),
  });
}

export function useCreateProperty(domain = "real_estate") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: PropertyCreateRequest) => {
      const useMock = isMockEnabled("properties");
      return useMock ? createPropertyMock(payload) : createPropertyReal(payload, domain);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties-page"] });
    },
  });
}

export function useUpdateProperty(domain = "real_estate") {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: PropertyUpdateRequest }) => {
      const useMock = isMockEnabled("properties");
      return useMock ? updatePropertyMock(id, payload) : updatePropertyReal(id, payload, domain);
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties-page"] });
      queryClient.invalidateQueries({ queryKey: ["property", vars.id] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (propertyId: string) => {
      const useMock = isMockEnabled("properties");
      return useMock ? deletePropertyMock(propertyId) : deletePropertyReal(propertyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["properties-page"] });
    },
  });
}
