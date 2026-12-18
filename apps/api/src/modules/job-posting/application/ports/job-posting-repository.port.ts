import { JobPosting } from "../../domain/job-posting.entity";
import { JobPostingOwner } from "../../domain/job-posting-owner";
import { OpportunityKind } from "../../domain/opportunity-kind";

export interface JobPostingFilter {
  location?: string;
  kind?: OpportunityKind;
}

export interface JobPostingRepository {
  save(jobPosting: JobPosting): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<JobPosting | null>;
  findByOwner(owner: JobPostingOwner): Promise<JobPosting[]>;
  findPublished(filter?: JobPostingFilter): Promise<JobPosting[]>;
  findPendingModeration(): Promise<JobPosting[]>;
  findExpiredPublished(now: Date): Promise<JobPosting[]>;
}
