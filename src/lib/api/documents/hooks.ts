"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchDocumentsReal, toggleDocumentStatusReal } from "./real";
import { fetchDocumentsMock, toggleDocumentStatusMock } from "./mock";
import { adaptDocumentItem } from "./adapter";
import { UIDocumentItem } from "./schema";

export function useDocuments(forceMock = false) {
  const useMock = forceMock || isMockEnabled("documents");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UIDocumentItem[], Error>({
    queryKey: ["documents", useMock],
    queryFn: async () => {
      try {
        const raw = useMock ? await fetchDocumentsMock() : await fetchDocumentsReal();
        return raw.map((d) => adaptDocumentItem(d, source));
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await fetchDocumentsMock();
        return mockRaw.map((d) => adaptDocumentItem(d, "Demo"));
      }
    },
    staleTime: 1000 * 60,
  });
}

export function useToggleDocumentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ docId, newStatus }: { docId: string; newStatus: "active" | "retired" }) => {
      const useMock = isMockEnabled("documents");
      return useMock
        ? toggleDocumentStatusMock(docId, newStatus)
        : toggleDocumentStatusReal(docId, newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}

