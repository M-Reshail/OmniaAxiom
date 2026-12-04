import { z } from "zod";

export const ExtractionRequestSchema = z.object({
  text: z.string().min(1),
  domain: z.string().default("real_estate"),
  provider: z.enum(["ollama", "groq"]).optional().nullable(),
});

export const ExtractionDataSchema = z.object({
  domain: z.string(),
  action: z.string(),
  target_entity: z.string().nullable().optional(),
  filters: z.record(z.string(), z.any()).default({}),
  provider: z.string(),
  latency_ms: z.number(),
  fallback_used: z.boolean().default(false),
  error: z.string().nullable().optional(),
});

export type ExtractionRequest = z.infer<typeof ExtractionRequestSchema>;
export type ExtractionData = z.infer<typeof ExtractionDataSchema>;

export interface UIExtractionResult extends ExtractionData {
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}
