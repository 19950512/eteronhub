import { Inject, Injectable } from "@nestjs/common";
import { JobPostingInternalView } from "../../domain/job-posting.entity";
import { JobPostingOwner } from "../../domain/job-posting-owner";
import { JOB_POSTING_REPOSITORY } from "../../job-posting.tokens";
import { JobPostingRepository } from "../ports/job-posting-repository.port";

@Injectable()
export class ListOwnJobPostingsUseCase {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
  ) {}

  async execute(owner: JobPostingOwner): Promise<JobPostingInternalView[]> {
    const jobPostings = await this.jobPostingRepository.findByOwner(owner);
    return jobPostings.map((jobPosting) => jobPosting.toInternalView());
  }
}
