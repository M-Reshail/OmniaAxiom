import { backendFetch } from "../client";
import { TenantItem, TenantsListSchema } from "./schema";

export async function fetchTenantsReal(): Promise<TenantItem[]> {
  const data = await backendFetch<any[]>("/api/v1/tenants");
  return TenantsListSchema.parse(data);
}

