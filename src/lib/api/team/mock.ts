import { TeamMember } from "./schema";

const MOCK_TEAM_DATA: TeamMember[] = [
  {
    id: "usr-01",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    phone_number_normalized: "+92 300 1234567",
    display_name: "Muhammad Usman",
    role: "admin",
    is_active: true,
    created_at: "2026-01-15T00:00:00Z",
  },
  {
    id: "usr-02",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    phone_number_normalized: "+92 321 5556677",
    display_name: "Tariq Mehmood",
    role: "dealer",
    is_active: true,
    created_at: "2026-02-01T00:00:00Z",
  },
  {
    id: "usr-03",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    phone_number_normalized: "+92 333 4443322",
    display_name: "Zainab Bibi",
    role: "dealer",
    is_active: true,
    created_at: "2026-02-15T00:00:00Z",
  },
  {
    id: "usr-04",
    tenant_id: "11111111-1111-1111-1111-111111111111",
    phone_number_normalized: "+92 345 8899001",
    display_name: "Farhan Saeed",
    role: "operator",
    is_active: true,
    created_at: "2026-03-01T00:00:00Z",
  },
];

let inMemoryTeam = [...MOCK_TEAM_DATA];

export async function fetchTeamMembersMock(): Promise<TeamMember[]> {
  return inMemoryTeam;
}

export async function updateTeamMemberRoleMock(
  memberId: string,
  role: "admin" | "dealer" | "operator"
): Promise<TeamMember> {
  const idx = inMemoryTeam.findIndex((m) => m.id === memberId);
  if (idx === -1) throw new Error(`User ${memberId} not found`);
  inMemoryTeam[idx] = { ...inMemoryTeam[idx], role };
  return inMemoryTeam[idx];
}

export async function inviteTeamMemberMock(payload: {
  phone_number: string;
  display_name: string;
  role: any;
}): Promise<TeamMember> {
  const created: TeamMember = {
    id: `usr-${Date.now()}`,
    tenant_id: "11111111-1111-1111-1111-111111111111",
    phone_number_normalized: payload.phone_number,
    display_name: payload.display_name,
    role: payload.role || "dealer",
    is_active: true,
    created_at: new Date().toISOString(),
  };
  inMemoryTeam.push(created);
  return created;
}

