import { z } from "zod";

export const CalendarIcsResponseSchema = z.string().min(10);
export type CalendarIcsResponse = z.infer<typeof CalendarIcsResponseSchema>;

export interface UICalendarConfig {
  isConnected: boolean;
  provider: "google" | "outlook" | "apple" | "manual";
  calendarEmail?: string;
  autoSyncVisits: boolean;
  source: "Live" | "Demo" | "Blocked" | "Not exposed by backend";
}

