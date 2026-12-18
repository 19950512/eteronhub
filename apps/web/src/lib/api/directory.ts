import { apiFetch } from "./client";

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DirectoryQuery {
  area?: string;
  state?: string;
  q?: string;
  page?: number;
}

export interface PublicProfessional {
  id: string;
  name: string;
  headline: string;
  areas: string[];
  areaOther: string | null;
  city: string;
  state: string;
  bio: string | null;
  segments: string[];
  segmentOther: string | null;
  softwares: { name: string; version: string | null }[];
  memberSince: string;
}

export interface PublicCompany {
  id: string;
  name: string;
  sector: string | null;
  areas: string[];
  areaOther: string | null;
  city: string;
  state: string;
  description: string;
  services: string[];
  memberSince: string;
}

export function toQueryString(query: object): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function listProfessionals(
  query: DirectoryQuery,
): Promise<Page<PublicProfessional>> {
  return apiFetch(`/directory/professionals${toQueryString(query)}`);
}

export function getProfessional(id: string): Promise<PublicProfessional> {
  return apiFetch(`/directory/professionals/${encodeURIComponent(id)}`);
}

export function listCompanies(query: DirectoryQuery): Promise<Page<PublicCompany>> {
  return apiFetch(`/directory/companies${toQueryString(query)}`);
}

export function getCompany(id: string): Promise<PublicCompany> {
  return apiFetch(`/directory/companies/${encodeURIComponent(id)}`);
}
