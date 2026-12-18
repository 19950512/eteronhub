import { Inject, Injectable } from "@nestjs/common";
import { JobPostingOwner } from "../../domain/job-posting-owner";
import { JOB_POSTING_REPOSITORY } from "../../job-posting.tokens";
import { JobPostingCommand, toJobPostingDraft } from "../job-posting-command";
import { loadOwnedJobPosting } from "../load-owned-job-posting";
import { JobPostingRepository } from "../ports/job-posting-repository.port";

@Injectable()
export class UpdateJobPostingDraftUseCase {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
  ) {}

  async execute(
    owner: JobPostingOwner,
    jobPostingId: string,
    command: JobPostingCommand,
  ): Promise<void> {
    const jobPosting = await loadOwnedJobPosting(
      this.jobPostingRepository,
      owner,
      jobPostingId,
    );
    jobPosting.updateDraft(toJobPostingDraft(command));
    await this.jobPostingRepository.save(jobPosting);
  }
}
