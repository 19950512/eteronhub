import { Inject, Injectable } from "@nestjs/common";
import {
  PasswordResetLink,
  passwordResetEmail,
} from "../../../../shared-kernel/application/account-emails";
import { Mailer } from "../../../../shared-kernel/application/mailer.port";
import { Email } from "../../../../shared-kernel/domain/email.vo";
import { MAILER, WEB_APP_URL } from "../../../../shared-kernel/tokens";
import { COMPANY_REPOSITORY } from "../../../company/company.tokens";
import { CompanyRepository } from "../../../company/application/ports/company-repository.port";
import { WORKER_REPOSITORY } from "../../../worker/worker.tokens";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { PASSWORD_RESET_TOKEN_REPOSITORY } from "../../account-recovery.tokens";
import {
  PASSWORD_RESET_TTL_MINUTES,
  PasswordResetToken,
  RecoverableAccountKind,
} from "../../domain/password-reset-token";
import { PasswordResetTokenRepository } from "../ports/password-reset-token-repository.port";

export interface RequestPasswordResetInput {
  email: string;
}

// invariant: a resposta é a mesma com ou sem conta para o e-mail — o caso de
// uso não devolve nada e não lança por e-mail desconhecido, para a tela de
// "esqueci a senha" não virar consulta de quem está cadastrado.
@Injectable()
export class RequestPasswordResetUseCase {
  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
    @Inject(COMPANY_REPOSITORY) private readonly companyRepository: CompanyRepository,
    @Inject(PASSWORD_RESET_TOKEN_REPOSITORY)
    private readonly tokenRepository: PasswordResetTokenRepository,
    @Inject(MAILER) private readonly mailer: Mailer,
    @Inject(WEB_APP_URL) private readonly webAppUrl: string,
  ) {}

  async execute(input: RequestPasswordResetInput, now = new Date()): Promise<void> {
    let email: Email;
    try {
      email = Email.create(input.email);
    } catch {
      return;
    }

    const [worker, company] = await Promise.all([
      this.workerRepository.findByEmail(email),
      this.companyRepository.findByEmail(email),
    ]);
    // why: o mesmo e-mail pode ter conta de profissional e de empresa; cada uma
    // tem a própria senha, então cada uma recebe o próprio link.
    const accounts: { kind: RecoverableAccountKind; id: string }[] = [];
    if (worker?.status === "ACTIVE") accounts.push({ kind: "WORKER", id: worker.id });
    if (company?.status === "ACTIVE") accounts.push({ kind: "COMPANY", id: company.id });
    if (accounts.length === 0) return;

    const links: PasswordResetLink[] = [];
    for (const account of accounts) {
      const { token, secret } = PasswordResetToken.issue({
        accountKind: account.kind,
        accountId: account.id,
        now,
      });
      await this.tokenRepository.save(token);
      // why: o segredo vai no fragmento (#), que o navegador não envia ao
      // servidor — não fica em log de acesso do nginx nem em Referer.
      links.push({
        kind: account.kind,
        url: `${this.webAppUrl}/redefinir-senha#token=${secret}`,
      });
    }

    // why: sem await — a resposta não espera o SMTP; o Mailer nunca rejeita.
    void this.mailer.send(
      passwordResetEmail({
        to: email.value,
        links,
        validForMinutes: PASSWORD_RESET_TTL_MINUTES,
      }),
    );
  }
}
