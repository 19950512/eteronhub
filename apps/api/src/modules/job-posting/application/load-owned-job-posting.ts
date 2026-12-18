import { JobPosting } from "../domain/job-posting.entity";
import { JobPostingOwner } from "../domain/job-posting-owner";
import { JobPostingNotFoundError, JobPostingNotOwnedError } from "./errors";
import { JobPostingRepository } from "./ports/job-posting-repository.port";

export async function loadOwnedJobPosting(
  jobPostingRepository: JobPostingRepository,
  owner: JobPostingOwner,
  jobPostingId: string,
): Promise<JobPosting> {
  const jobPosting = await jobPostingRepository.findById(jobPostingId);
  if (!jobPosting) {
    throw new JobPostingNotFoundError(`Oportunidade não encontrada: ${jobPostingId}`);
  }
  if (!jobPosting.isOwnedBy(owner)) {
    throw new JobPostingNotOwnedError("Esta oportunidade não pertence à sua conta");
  }
  return jobPosting;
}
