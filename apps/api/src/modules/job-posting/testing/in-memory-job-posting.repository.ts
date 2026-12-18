import { JobPostingRepository } from "../application/ports/job-posting-repository.port";
import { JobPosting } from "../domain/job-posting.entity";
import { JobPostingOwner } from "../domain/job-posting-owner";

export class InMemoryJobPostingRepository implements JobPostingRepository {
  readonly jobPostings = new Map<string, JobPosting>();
  saves = 0;

  async save(jobPosting: JobPosting): Promise<void> {
    this.saves += 1;
    this.jobPostings.set(jobPosting.id, jobPosting);
  }

  async delete(id: string): Promise<void> {
    this.jobPostings.delete(id);
  }

  async findById(id: string): Promise<JobPosting | null> {
    return this.jobPostings.get(id) ?? null;
  }

  async findByOwner(owner: JobPostingOwner): Promise<JobPosting[]> {
    return [...this.jobPostings.values()].filter((job) => job.isOwnedBy(owner));
  }

  async findPublished(): Promise<JobPosting[]> {
    return [...this.jobPostings.values()].filter((job) => job.status === "PUBLISHED");
  }

  async findPendingModeration(): Promise<JobPosting[]> {
    return [...this.jobPostings.values()].filter((job) => job.status === "IN_MODERATION");
  }

  async findExpiredPublished(now: Date): Promise<JobPosting[]> {
    return (await this.findPublished()).filter(
      (job) => job.expiresAt !== null && job.expiresAt <= now,
    );
  }
}
