import { Inject, Injectable } from "@nestjs/common";
import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { Password } from "../../../../shared-kernel/domain/password.vo";
import { PASSWORD_HASHER } from "../../../../shared-kernel/tokens";
import { COMPANY_REPOSITORY } from "../../../company/company.tokens";
import { CompanyRepository } from "../../../company/application/ports/company-repository.port";
import { WORKER_REPOSITORY } from "../../../worker/worker.tokens";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { PASSWORD_RESET_TOKEN_REPOSITORY } from "../../account-recovery.tokens";
import {
  InvalidPasswordResetTokenError,
  PasswordResetToken,
} from "../../domain/password-reset-token";
import { PasswordResetTokenRepository } from "../ports/password-reset-token-repository.port";

export interface ResetPasswordInput {
  token: string;
  password: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
    @Inject(COMPANY_REPOSITORY) private readonly companyRepository: CompanyRepository,
    @Inject(PASSWORD_RESET_TOKEN_REPOSITORY)
    private readonly tokenRepository: PasswordResetTokenRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ResetPasswordInput, now = new Date()): Promise<void> {
    Password.create(input.password);

    const record = await this.tokenRepository.findByTokenHash(
      PasswordResetToken.hashSecret(input.token),
    );
    if (!record) throw new InvalidPasswordResetTokenError();
    record.ensureUsableAt(now);

    if (record.accountKind === "WORKER") {
      const worker = await this.workerRepository.findById(record.accountId);
      const passwordHash = await this.claim(record, worker?.status, input.password, now);
      worker?.changePassword(passwordHash);
      if (worker) await this.workerRepository.save(worker);
    } else {
      const company = await this.companyRepository.findById(record.accountId);
      const passwordHash = await this.claim(record, company?.status, input.password, now);
      company?.changePassword(passwordHash);
      if (company) await this.companyRepository.save(company);
    }

    // why: outros links pedidos antes deixam de valer — quem trocou a senha
    // por suspeita de invasão não quer um e-mail antigo ainda funcionando.
    await this.tokenRepository.invalidatePendingFor(
      record.accountKind,
      record.accountId,
      now,
    );
  }

  private async claim(
    record: PasswordResetToken,
    accountStatus: string | undefined,
    password: string,
    now: Date,
  ): Promise<string> {
    // why: conta suspensa ou excluída depois do pedido não volta a ter senha
    // válida por um link antigo.
    if (accountStatus !== "ACTIVE") {
      throw new InvalidPasswordResetTokenError();
    }
    const passwordHash = await this.passwordHasher.hash(password);
    if (!(await this.tokenRepository.markUsed(record.id, now))) {
      throw new InvalidPasswordResetTokenError();
    }
    return passwordHash;
  }
}
