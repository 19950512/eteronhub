import { Inject, Injectable } from "@nestjs/common";
import { CompanyRepository } from "../../../company/application/ports/company-repository.port";
import { COMPANY_REPOSITORY } from "../../../company/company.tokens";
import { JobPostingNotFoundError } from "../../../job-posting/application/errors";
import { JobPostingRepository } from "../../../job-posting/application/ports/job-posting-repository.port";
import {
  JobPostingPublicView,
  JobPostingUnlockedView,
} from "../../../job-posting/domain/job-posting.entity";
import { JobPostingOwner } from "../../../job-posting/domain/job-posting-owner";
import { JOB_POSTING_REPOSITORY } from "../../../job-posting/job-posting.tokens";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { WORKER_REPOSITORY } from "../../../worker/worker.tokens";
import { JOB_UNLOCK_REPOSITORY } from "../../job-unlock.tokens";
import { JobUnlockRepository } from "../ports/job-unlock-repository.port";

@Injectable()
export class GetJobPostingDetailsForWorkerUseCase {
  constructor(
    @Inject(JOB_UNLOCK_REPOSITORY)
    private readonly jobUnlockRepository: JobUnlockRepository,
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
    @Inject(COMPANY_REPOSITORY) private readonly companyRepository: CompanyRepository,
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
  ) {}

  async execute(
    workerId: string,
    jobPostingId: string,
  ): Promise<JobPostingPublicView | JobPostingUnlockedView> {
    const jobPosting = await this.jobPostingRepository.findById(jobPostingId);
    if (!jobPosting) {
      throw new JobPostingNotFoundError(`Oportunidade não encontrada: ${jobPostingId}`);
    }

    const isOwner = jobPosting.isOwnedBy({ role: "WORKER", id: workerId });
    const unlocked =
      isOwner ||
      (await this.jobUnlockRepository.findByWorkerAndJobPosting(
        workerId,
        jobPostingId,
      )) !== null;
    if (unlocked) {
      return jobPosting.toUnlockedView({
        publisherName: await this.publisherName(jobPosting.owner),
        isOwner,
      });
    }

    // invariant: sem desbloqueio vale a regra do detalhe público — fora do
    // catálogo (não PUBLISHED), a oportunidade não existe para quem não a
    // desbloqueou.
    if (jobPosting.status !== "PUBLISHED") {
      throw new JobPostingNotFoundError(`Oportunidade não encontrada: ${jobPostingId}`);
    }

    return jobPosting.toPublicView();
  }

  private async publisherName(owner: JobPostingOwner): Promise<string> {
    if (owner.role === "WORKER") {
      return (await this.workerRepository.findById(owner.id))?.nome ?? "";
    }
    const company = await this.companyRepository.findById(owner.id);
    return company?.nomeFantasia ?? company?.razaoSocial ?? "";
  }
}
