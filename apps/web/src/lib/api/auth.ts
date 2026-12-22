import { apiFetch } from "./client";

export interface LegalConsentInput {
  acceptTerms: boolean;
  acceptPrivacyPolicy: boolean;
  confirmAdult: boolean;
}

export interface RegisterCompanyInput extends LegalConsentInput {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  email: string;
  password: string;
}

export interface RegisterWorkerInput extends LegalConsentInput {
  cpf: string;
  nome: string;
  email: string;
  password: string;
}

export function registerCompany(input: RegisterCompanyInput): Promise<{ id: string }> {
  return apiFetch("/companies", { method: "POST", body: input });
}

export function registerWorker(input: RegisterWorkerInput): Promise<{ id: string }> {
  return apiFetch("/workers", { method: "POST", body: input });
}

export type AccountRole = "COMPANY" | "WORKER";

export type LoginResult =
  { role: AccountRole; accessToken: string } | { chooseAccount: AccountRole[] };

// why: sem `role` a API descobre a conta pelo e-mail e pela senha; ela só devolve
// `chooseAccount` quando a mesma senha serve para uma conta de cada tipo.
export function login(input: {
  role?: AccountRole;
  email: string;
  password: string;
}): Promise<LoginResult> {
  return apiFetch("/auth/login", { method: "POST", body: input });
}

export function loginAdmin(input: {
  email: string;
  password: string;
}): Promise<{ accessToken: string }> {
  return apiFetch("/admin/auth/login", { method: "POST", body: input });
}

// why: a API responde igual exista ou não conta com o e-mail, para a tela não
// servir de consulta de quem está cadastrado.
export function requestPasswordReset(email: string): Promise<void> {
  return apiFetch("/auth/password-reset/request", { method: "POST", body: { email } });
}

export function resetPassword(input: { token: string; password: string }): Promise<void> {
  return apiFetch("/auth/password-reset/confirm", { method: "POST", body: input });
}
