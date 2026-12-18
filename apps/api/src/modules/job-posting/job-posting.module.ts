import { Module } from "@nestjs/common";
import { CloseJobPostingUseCase } from "./application/use-cases/close-job-posting.use-case";
import { CreateJobPostingUseCase } from "./application/use-cases/create-job-posting.use-case";
import { ExpireJobPostingsUseCase } from "./application/use-cases/expire-job-postings.use-case";
import { GetPublicJobPostingDetailsUseCase } from "./application/use-cases/get-public-job-posting-details.use-case";
import { ListOwnJobPostingsUseCase } from "./application/use-cases/list-own-job-postings.use-case";
import { ListPublicJobPostingsUseCase } from "./application/use-cases/list-public-job-postings.use-case";
import { SubmitJobPostingForModerationUseCase } from "./application/use-cases/submit-job-posting-for-moderation.use-case";
import { UpdateJobPostingDraftUseCase } from "./application/use-cases/update-job-posting-draft.use-case";
import { ExpireJobPostingsJob } from "./infra/jobs/expire-job-postings.job";
import { PrismaJobPostingRepository } from "./infra/persistence/prisma-job-posting.repository";
import { JobPostingOwnerController } from "./job-posting-owner.controller";
import { JOB_POSTING_REPOSITORY } from "./job-posting.tokens";

// O controller público (JobPostingPublicController) NÃO é registrado aqui —
// ele vive em job-posting-catalog.module.ts, que importa este módulo e o
// job-unlock. Isso evita uma dependência circular entre job-posting e
// job-unlock (job-unlock precisa de JOB_POSTING_REPOSITORY; se este módulo
// também importasse job-unlock para o controller público, os dois módulos
// dependeriam um do outro).
@Module({
  controllers: [JobPostingOwnerController],
  providers: [
    { provide: JOB_POSTING_REPOSITORY, useClass: PrismaJobPostingRepository },
    CreateJobPostingUseCase,
    UpdateJobPostingDraftUseCase,
    SubmitJobPostingForModerationUseCase,
    CloseJobPostingUseCase,
    ListOwnJobPostingsUseCase,
    ListPublicJobPostingsUseCase,
    GetPublicJobPostingDetailsUseCase,
    ExpireJobPostingsUseCase,
    ExpireJobPostingsJob,
  ],
  exports: [
    JOB_POSTING_REPOSITORY,
    ListPublicJobPostingsUseCase,
    GetPublicJobPostingDetailsUseCase,
  ],
})
export class JobPostingModule {}
