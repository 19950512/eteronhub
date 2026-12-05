import { Inject, Injectable, Logger } from "@nestjs/common";
import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { PASSWORD_HASHER } from "../../../../shared-kernel/tokens";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { WORKER_REPOSITORY } from "../../../worker/worker.tokens";
import { DeleteOwnerProjectsUseCase } from "../../../project/application/use-cases/manage-own-projects.use-case";
import { AccountNotFoundError, DeletionPasswordMismatchError } from "../errors";

@Injectable()
export class DeleteWorkerAccountUseCase {
  private readonly logger = new Logger(DeleteWorkerAccountUseCase.name);

  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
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

    // hazard: sem transação entre os repositórios. Os projetos saem antes de a
    // conta ser anonimizada: se o segundo passo falhar, a pessoa ainda entra e
    // pode tentar de novo — o contrário deixaria fotos de uma conta excluída.
    const projects = await this.deleteOwnerProjects.execute({
      role: "WORKER",
      id: workerId,
    });

    worker.deleteAccount(now);
    await this.workerRepository.save(worker);

    this.logger.log(
      `Conta de trabalhador ${workerId} excluída a pedido do titular; ${projects} projeto(s) apagado(s)`,
    );
  }
}
