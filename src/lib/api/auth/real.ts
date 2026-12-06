import { backendFetch } from "../client";
import {
  AccountOut,
  AccountOutSchema,
  AuthResponse,
  AuthResponseSchema,
  BusinessNumberRequest,
  ChangePhoneRequest,
  DomainOut,
  DomainOutSchema,
  LoginRequest,
  MeResponse,
  MeResponseSchema,
  PhoneChangedResponse,
  PhoneChangedResponseSchema,
  ProfileUpdateRequest,
  RegisterRequest,
  RequirementsResponse,
  RequirementsResponseSchema,
  SigninStartRequest,
  SigninStartResponse,
  SigninStartResponseSchema,
  SigninStatusResponse,
  SigninStatusResponseSchema,
  TenantOut,
  TenantOutSchema,
  WorkspaceCreateRequest,
} from "./schema";
import { z } from "zod";

export async function registerOwnerReal(payload: RegisterRequest): Promise<AuthResponse> {
  const data = await backendFetch<any>("/api/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
    skipAuthRefresh: true,
  });
  return AuthResponseSchema.parse(data);
}

export async function loginReal(payload: LoginRequest): Promise<AuthResponse> {
  const data = await backendFetch<any>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
    skipAuthRefresh: true,
  });
  return AuthResponseSchema.parse(data);
}

export async function startWhatsappSigninReal(
  payload: SigninStartRequest
): Promise<SigninStartResponse> {
  const data = await backendFetch<any>("/api/v1/auth/start", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
    skipAuthRefresh: true,
  });
  return SigninStartResponseSchema.parse(data);
}

export interface PollChallengeOptions {
  accountPassword?: string;
  newAccount?: boolean;
}

export async function pollWhatsappChallengeReal(
  challengeId: string,
  challengeSecret: string,
  options: PollChallengeOptions = {}
): Promise<SigninStatusResponse> {
  const headers: Record<string, string> = {
    "X-Challenge-Secret": challengeSecret,
  };
  if (options.accountPassword) {
    headers["X-Account-Password"] = options.accountPassword;
  }
  const data = await backendFetch<any>(
    `/api/v1/auth/challenges/${encodeURIComponent(challengeId)}`,
    {
      method: "GET",
      headers,
      skipAuth: true,
      skipAuthRefresh: true,
    },
    options.newAccount ? { new_account: true } : {}
  );
  return SigninStatusResponseSchema.parse(data);
}

export async function refreshTokenReal(
  refreshToken: string,
  tenantId?: string | null
): Promise<AuthResponse> {
  const body: Record<string, any> = { refresh_token: refreshToken };
  if (tenantId) {
    body.tenant_id = tenantId;
  }
  const data = await backendFetch<any>("/api/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify(body),
    skipAuth: true,
    skipAuthRefresh: true,
  });
  return AuthResponseSchema.parse(data);
}

export async function logoutReal(refreshToken: string): Promise<void> {
  await backendFetch<void>("/api/v1/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken }),
    skipAuth: true,
    skipAuthRefresh: true,
  });
}

export async function fetchMeReal(): Promise<MeResponse> {
  const data = await backendFetch<any>("/api/v1/auth/me");
  return MeResponseSchema.parse(data);
}

export async function fetchRequirementsReal(action?: string): Promise<RequirementsResponse> {
  const data = await backendFetch<any>(
    "/api/v1/auth/me/requirements",
    {},
    action ? { action } : {}
  );
  return RequirementsResponseSchema.parse(data);
}

export async function updateProfileReal(payload: ProfileUpdateRequest): Promise<AccountOut> {
  const data = await backendFetch<any>("/api/v1/auth/me/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return AccountOutSchema.parse(data);
}

export async function fetchDomainsReal(): Promise<DomainOut[]> {
  const data = await backendFetch<any[]>("/api/v1/domains", {
    skipAuth: true,
    skipAuthRefresh: true,
  });
  return z.array(DomainOutSchema).parse(data);
}

export async function createWorkspaceReal(
  payload: WorkspaceCreateRequest
): Promise<AuthResponse> {
  const data = await backendFetch<any>("/api/v1/workspaces", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return AuthResponseSchema.parse(data);
}

export async function changeMyPhoneReal(payload: ChangePhoneRequest): Promise<PhoneChangedResponse> {
  const data = await backendFetch<any>("/api/v1/auth/me/phone", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return PhoneChangedResponseSchema.parse(data);
}

export async function setWhatsappBusinessNumberReal(
  payload: BusinessNumberRequest
): Promise<TenantOut> {
  const data = await backendFetch<any>("/api/v1/auth/tenant/whatsapp-number", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return TenantOutSchema.parse(data);
}
