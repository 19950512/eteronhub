import { Inject, Injectable } from "@nestjs/common";
import { JobPosting } from "../../domain/job-posting.entity";
import { JobPostingOwner } from "../../domain/job-posting-owner";
import { JOB_POSTING_REPOSITORY } from "../../job-posting.tokens";
import { JobPostingCommand, toJobPostingDraft } from "../job-posting-command";
import { JobPostingRepository } from "../ports/job-posting-repository.port";

export interface CreateJobPostingOutput {
  jobPostingId: string;
}

@Injectable()
export class CreateJobPostingUseCase {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
  ) {}

  async execute(
    owner: JobPostingOwner,
    command: JobPostingCommand,
  ): Promise<CreateJobPostingOutput> {
    const jobPosting = JobPosting.create(owner, toJobPostingDraft(command));
    await this.jobPostingRepository.save(jobPosting);
    return { jobPostingId: jobPosting.id };
  }
}
