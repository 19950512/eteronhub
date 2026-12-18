import { apiFetch } from "./client";
import { toQueryString } from "./directory";

export type JobPostingStatus =
  "DRAFT" | "IN_MODERATION" | "PUBLISHED" | "REJECTED" | "CLOSED" | "EXPIRED";

export type OpportunityKind = "JOB" | "SERVICE" | "PARTNERSHIP";
export type OpportunityPublisher = "COMPANY" | "WORKER";

export interface JobPostingContact {
  email: string | null;
  phone: string | null;
  applicationUrl: string | null;
}

export interface JobPostingPublicView {
  id: string;
  kind: OpportunityKind;
  publishedBy: OpportunityPublisher;
  title: string;
  description: string;
  requirements: string;
  salaryRangeCents: { min: number; max: number } | null;
  location: string;
  unlockCost: number;
  publishedAt: string | null;
  expiresAt: string | null;
}

export interface JobPostingInternalView extends JobPostingPublicView {
  ownerId: string;
  status: JobPostingStatus;
  contactInfo: JobPostingContact;
  rejectionReason: string | null;
  createdAt: string;
}

export interface JobPostingUnlockedView extends JobPostingPublicView {
  publisherName: string;
  isOwner: boolean;
  contactInfo: JobPostingContact;
}

export interface JobPostingFormInput {
  kind: OpportunityKind;
  title: string;
  description: string;
  requirements: string;
  salaryMinCents: number | null;
  salaryMaxCents: number | null;
  location: string;
  contactEmail?: string;
  contactPhone?: string;
  contactApplicationUrl?: string;
  unlockCost: number;
}

export interface PublicJobPostingQuery {
  location?: string;
  kind?: OpportunityKind;
}

export function listPublicJobPostings(
  query: PublicJobPostingQuery = {},
): Promise<JobPostingPublicView[]> {
  return apiFetch(`/job-postings${toQueryString(query)}`);
}

export function getJobPostingDetails(
  id: string,
  token?: string,
): Promise<JobPostingPublicView | JobPostingUnlockedView> {
  return apiFetch(`/job-postings/${encodeURIComponent(id)}`, { token });
}

export function listOwnJobPostings(token: string): Promise<JobPostingInternalView[]> {
  return apiFetch("/me/job-postings", { token });
}

export function createJobPosting(
  token: string,
  input: JobPostingFormInput,
): Promise<{ id: string }> {
  return apiFetch("/me/job-postings", { method: "POST", token, body: input });
}

export function updateJobPostingDraft(
  token: string,
  id: string,
  input: JobPostingFormInput,
): Promise<void> {
  return apiFetch(`/me/job-postings/${id}`, { method: "PATCH", token, body: input });
}

export function submitJobPostingForModeration(token: string, id: string): Promise<void> {
  return apiFetch(`/me/job-postings/${id}/submit`, { method: "POST", token });
}

export function closeJobPosting(token: string, id: string): Promise<void> {
  return apiFetch(`/me/job-postings/${id}/close`, { method: "POST", token });
}
