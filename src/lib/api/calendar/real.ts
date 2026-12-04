import { backendFetch } from "../client";
import { CalendarIcsResponse, CalendarIcsResponseSchema } from "./schema";

export async function fetchBookingIcsReal(token: string): Promise<CalendarIcsResponse> {
  const data = await backendFetch<string>(
    `/api/v1/calendar/bookings/${encodeURIComponent(token)}.ics`,
    { skipAuth: true, skipAuthRefresh: true }
  );
  return CalendarIcsResponseSchema.parse(data);
}

/** Backward-compatible alias */
export const fetchVisitIcsReal = fetchBookingIcsReal;

export function getBookingIcsDownloadUrl(token: string): string {
  return `/api/backend/v1/calendar/bookings/${encodeURIComponent(token)}.ics`;
}
