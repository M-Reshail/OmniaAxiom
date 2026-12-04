"use client";

import { useMutation } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { extractIntentReal } from "./real";
import { extractIntentMock } from "./mock";
import { adaptExtractionResult } from "./adapter";
import { ExtractionRequest, UIExtractionResult } from "./schema";

export function useExtractIntent() {
  return useMutation<UIExtractionResult, Error, ExtractionRequest>({
    mutationFn: async (payload: ExtractionRequest) => {
      const useMock = isMockEnabled("intent");
      const source: SourceStatus = useMock ? "Demo" : "Live";

      try {
        const raw = useMock ? await extractIntentMock(payload) : await extractIntentReal(payload);
        return adaptExtractionResult(raw, source);
      } catch (err: any) {
        if (!useMock) throw err;
        const mockRaw = await extractIntentMock(payload);
        return adaptExtractionResult(mockRaw, "Demo");
      }
    },
  });
}

