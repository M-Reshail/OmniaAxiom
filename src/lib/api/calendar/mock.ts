import { CalendarIcsResponse, UICalendarConfig } from "./schema";

export async function fetchVisitIcsMock(visitId: string): Promise<CalendarIcsResponse> {
  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//OmniAxiom//Visit Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:visit-${visitId}@omniaxiom.com
DTSTAMP:20261030T100000Z
DTSTART:20261102T090000Z
DTEND:20261102T100000Z
SUMMARY:Property Visit (${visitId})
DESCRIPTION:Scheduled site visit with buyer via OmniAxiom
LOCATION:DHA Phase 5, Lahore
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;
}

export async function fetchCalendarConfigMock(): Promise<UICalendarConfig> {
  return {
    isConnected: true,
    provider: "google",
    calendarEmail: "operations@apexrealty.pk",
    autoSyncVisits: true,
    source: "Demo",
  };
}

