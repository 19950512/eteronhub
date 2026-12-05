import { apiFetch, apiUpload } from "./client";
import { Page, toQueryString } from "./directory";

export type ProjectOwnerRole = "WORKER" | "COMPANY";
export type ProjectStatus = "PUBLISHED" | "REMOVED";

export interface ProjectPhoto {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
}

export interface OwnProject {
  id: string;
  title: string;
  description: string;
  area: string;
  city: string | null;
  state: string | null;
  year: number | null;
  photos: ProjectPhoto[];
  status: ProjectStatus;
  removalReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ModerationProject extends OwnProject {
  owner: { role: ProjectOwnerRole; id: string };
}

export interface PublicProjectSummary {
  id: string;
  title: string;
  area: string;
  city: string | null;
  state: string | null;
  year: number | null;
  cover: ProjectPhoto | null;
  owner: { role: ProjectOwnerRole; id: string; name: string };
  createdAt: string;
}

export interface PublicProjectDetail extends PublicProjectSummary {
  description: string;
  photos: ProjectPhoto[];
}

export interface ProjectInput {
  title: string;
  description: string;
  area: string;
  city: string | null;
  state: string | null;
  year: number | null;
}

export interface PublicProjectQuery {
  area?: string;
  state?: string;
  q?: string;
  ownerRole?: ProjectOwnerRole;
  ownerId?: string;
  page?: number;
  pageSize?: number;
}

export function listPublicProjects(
  query: PublicProjectQuery = {},
): Promise<Page<PublicProjectSummary>> {
  return apiFetch(`/projects${toQueryString(query)}`);
}

export function getPublicProject(id: string): Promise<PublicProjectDetail> {
  return apiFetch(`/projects/${encodeURIComponent(id)}`);
}

export function listOwnProjects(token: string): Promise<OwnProject[]> {
  return apiFetch("/me/projects", { token });
}

export function createProject(token: string, input: ProjectInput): Promise<OwnProject> {
  return apiFetch("/me/projects", { method: "POST", token, body: input });
}

export function updateProject(
  token: string,
  id: string,
  input: ProjectInput,
): Promise<OwnProject> {
  return apiFetch(`/me/projects/${id}`, { method: "PUT", token, body: input });
}

export function deleteProject(token: string, id: string): Promise<void> {
  return apiFetch(`/me/projects/${id}`, { method: "DELETE", token });
}

export function uploadProjectPhoto(
  token: string,
  id: string,
  file: File,
): Promise<OwnProject> {
  const form = new FormData();
  form.append("photo", file);
  return apiUpload(`/me/projects/${id}/photos`, form, token);
}

export function deleteProjectPhoto(
  token: string,
  id: string,
  photoId: string,
): Promise<OwnProject> {
  return apiFetch(`/me/projects/${id}/photos/${photoId}`, { method: "DELETE", token });
}

export function listProjectsForModeration(token: string): Promise<ModerationProject[]> {
  return apiFetch("/admin/projects", { token });
}

export function removeProjectByModeration(
  token: string,
  id: string,
  reason: string,
): Promise<ModerationProject> {
  return apiFetch(`/admin/projects/${id}/removal`, {
    method: "POST",
    token,
    body: { reason },
  });
}
