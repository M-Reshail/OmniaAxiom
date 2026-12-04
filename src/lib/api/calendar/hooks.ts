"use client";

import { useQuery } from "@tanstack/react-query";
import { isMockEnabled, SourceStatus } from "../client";
import { fetchBookingIcsReal } from "./real";
import { fetchVisitIcsMock, fetchCalendarConfigMock } from "./mock";
import { UICalendarConfig } from "./schema";

export function useCalendarConfig() {
  const useMock = isMockEnabled("calendar");
  const source: SourceStatus = useMock ? "Demo" : "Live";

  return useQuery<UICalendarConfig, Error>({
    queryKey: ["calendar-config", useMock],
    queryFn: async () => {
      const mock = await fetchCalendarConfigMock();
      return { ...mock, source: "Demo" };
    },
  });
}

export function useBookingIcs(token: string, forceMock = false) {
  const useMock = forceMock || isMockEnabled("calendar");

  return useQuery<string, Error>({
    queryKey: ["booking-ics", token, useMock],
    queryFn: async () => {
      if (!token.trim()) return "";
      return useMock ? fetchVisitIcsMock(token.trim()) : fetchBookingIcsReal(token.trim());
    },
    enabled: Boolean(token.trim()),
    retry: false,
  });
}

/** Backward-compatible alias */
export const useVisitIcs = useBookingIcs;
