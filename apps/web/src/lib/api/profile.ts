import { apiFetch } from "./client";

export interface WorkerSoftware {
  name: string;
  version: string | null;
}

export interface WorkerProfile {
  id: string;
  nome: string;
  cpf: string;
  email: string;
  phone: string | null;
  bio: string | null;
  segments: string[];
  segmentOther: string | null;
  softwares: WorkerSoftware[];
  headline: string | null;
  areas: string[];
  areaOther: string | null;
  city: string | null;
  state: string | null;
  publicProfile: boolean;
  createdAt: string;
}

export interface WorkerProfileInput {
  phone: string | null;
  bio: string | null;
  segments: string[];
  segmentOther: string | null;
  softwares: WorkerSoftware[];
  headline: string | null;
  areas: string[];
  areaOther: string | null;
  city: string | null;
  state: string | null;
  publicProfile: boolean;
}

export interface CompanyProfile {
  id: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  email: string;
  sector: string | null;
  city: string | null;
  state: string | null;
  whatsapp: string | null;
  website: string | null;
  description: string | null;
  services: string[];
  areas: string[];
  areaOther: string | null;
  publicProfile: boolean;
  createdAt: string;
}

export interface CompanyProfileInput {
  nomeFantasia: string | null;
  sector: string | null;
  city: string | null;
  state: string | null;
  whatsapp: string | null;
  website: string | null;
  description: string | null;
  services: string[];
  areas: string[];
  areaOther: string | null;
  publicProfile: boolean;
}

export function getWorkerProfile(token: string): Promise<WorkerProfile> {
  return apiFetch("/workers/me/profile", { token });
}

export function updateWorkerProfile(
  token: string,
  input: WorkerProfileInput,
): Promise<WorkerProfile> {
  return apiFetch("/workers/me/profile", { method: "PUT", token, body: input });
}

export function getCompanyProfile(token: string): Promise<CompanyProfile> {
  return apiFetch("/companies/me/profile", { token });
}

export function updateCompanyProfile(
  token: string,
  input: CompanyProfileInput,
): Promise<CompanyProfile> {
  return apiFetch("/companies/me/profile", { method: "PUT", token, body: input });
}
