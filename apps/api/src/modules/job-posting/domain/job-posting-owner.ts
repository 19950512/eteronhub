export type JobPostingOwnerRole = "COMPANY" | "WORKER";

export interface JobPostingOwner {
  role: JobPostingOwnerRole;
  id: string;
}
