import { Inject, Injectable, Logger } from "@nestjs/common";
import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { PASSWORD_HASHER } from "../../../../shared-kernel/tokens";
import { JobPostingRepository } from "../../../job-posting/application/ports/job-posting-repository.port";
import { JOB_POSTING_REPOSITORY } from "../../../job-posting/job-posting.tokens";
import { JobUnlockRepository } from "../../../job-unlock/application/ports/job-unlock-repository.port";
import { JOB_UNLOCK_REPOSITORY } from "../../../job-unlock/job-unlock.tokens";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { WORKER_REPOSITORY } from "../../../worker/worker.tokens";
import { DeleteOwnerProjectsUseCase } from "../../../project/application/use-cases/manage-own-projects.use-case";
import { AccountNotFoundError, DeletionPasswordMismatchError } from "../errors";

@Injectable()
export class DeleteWorkerAccountUseCase {
  private readonly logger = new Logger(DeleteWorkerAccountUseCase.name);

  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
    @Inject(JOB_POSTING_REPOSITORY)
    private readonly jobPostingRepository: JobPostingRepository,
    @Inject(JOB_UNLOCK_REPOSITORY)
    private readonly jobUnlockRepository: JobUnlockRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    private readonly deleteOwnerProjects: DeleteOwnerProjectsUseCase,
  ) {}

  async execute(workerId: string, password: string, now = new Date()): Promise<void> {
    const worker = await this.workerRepository.findById(workerId);
    if (!worker) {
      throw new AccountNotFoundError();
    }
    if (!(await this.passwordHasher.compare(password, worker.passwordHash))) {
      throw new DeletionPasswordMismatchError();
    }

    // hazard: sem transação entre os repositórios. Oportunidades e projetos saem
    // antes de a conta ser anonimizada: se o segundo passo falhar, a pessoa ainda
    // entra e pode tentar de novo — o contrário deixaria contato e fotos no ar de
    // uma conta excluída.
    const opportunities = await this.removeOpportunities(workerId);
    const projects = await this.deleteOwnerProjects.execute({
      role: "WORKER",
      id: workerId,
    });

    worker.deleteAccount(now);
    await this.workerRepository.save(worker);

    this.logger.log(
      `Conta de profissional ${workerId} excluída a pedido do titular; ${opportunities} oportunidade(s) retirada(s), ${projects} projeto(s) apagado(s)`,
    );
  }

  // invariant: o contato de uma pessoa física só continua guardado se alguém
  // pagou para vê-lo (execução daquele contrato, docs/08). Oportunidade que
  // ninguém desbloqueou é apagada inteira.
  private async removeOpportunities(workerId: string): Promise<number> {
    const jobPostings = await this.jobPostingRepository.findByOwner({
      role: "WORKER",
      id: workerId,
    });
    for (const jobPosting of jobPostings) {
      // why: encerra antes de conferir os desbloqueios, para não surgir um novo
      // entre a conferência e a exclusão do registro.
      if (jobPosting.withdrawForAccountDeletion()) {
        await this.jobPostingRepository.save(jobPosting);
      }
      if (!(await this.jobUnlockRepository.existsForJobPosting(jobPosting.id))) {
        await this.jobPostingRepository.delete(jobPosting.id);
      }
    }
    return jobPostings.length;
  }
}
