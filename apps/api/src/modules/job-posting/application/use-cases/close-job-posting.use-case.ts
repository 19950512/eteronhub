import { Inject, Injectable } from "@nestjs/common";
import { JobPostingOwner } from "../../domain/job-posting-owner";
import { JOB_POSTING_REPOSITORY } from "../../job-posting.tokens";
import { loadOwnedJobPosting } from "../load-owned-job-posting";
import { JobPostingRepository } from "../ports/job-posting-repository.port";

@Injectable()
export class CloseJobPostingUseCase {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
  ) {}

  async execute(owner: JobPostingOwner, jobPostingId: string): Promise<void> {
    const jobPosting = await loadOwnedJobPosting(
      this.jobPostingRepository,
      owner,
      jobPostingId,
    );
    jobPosting.close();
    await this.jobPostingRepository.save(jobPosting);
  }
}
