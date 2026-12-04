import { TeamMember, UITeamMember } from "./schema";
import { SourceStatus } from "../client";

export function adaptTeamMember(raw: TeamMember, source: SourceStatus): UITeamMember {
  return {
    ...raw,
    source,
  };
}

