import { Inject, Injectable } from "@nestjs/common";
import { JobPostingPublicView } from "../../domain/job-posting.entity";
import { JOB_POSTING_REPOSITORY } from "../../job-posting.tokens";
import { JobPostingNotFoundError } from "../errors";
import { JobPostingRepository } from "../ports/job-posting-repository.port";

// why: visão de quem não entrou ou entrou como empresa. A visão do
// profissional, que pode ter desbloqueado, fica em
// GetJobPostingDetailsForWorkerUseCase (módulo job-unlock).
@Injectable()
export class GetPublicJobPostingDetailsUseCase {
  constructor(
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
  ) {}

  async execute(jobPostingId: string): Promise<JobPostingPublicView> {
    const jobPosting = await this.jobPostingRepository.findById(jobPostingId);
    if (!jobPosting || jobPosting.status !== "PUBLISHED") {
      throw new JobPostingNotFoundError(`Oportunidade não encontrada: ${jobPostingId}`);
    }
    return jobPosting.toPublicView();
  }
}
