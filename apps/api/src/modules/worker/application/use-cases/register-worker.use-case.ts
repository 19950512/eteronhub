import { Inject, Injectable } from "@nestjs/common";
import {
  ConsentLog,
  RequestContext,
} from "../../../../shared-kernel/application/consent-log.port";
import { registrationConfirmationEmail } from "../../../../shared-kernel/application/account-emails";
import { Mailer } from "../../../../shared-kernel/application/mailer.port";
import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { Cpf } from "../../../../shared-kernel/domain/cpf.vo";
import { Email } from "../../../../shared-kernel/domain/email.vo";
import {
  LegalConsent,
  LegalConsentInput,
} from "../../../../shared-kernel/domain/legal-consent.vo";
import { Password } from "../../../../shared-kernel/domain/password.vo";
import {
  CONSENT_LOG,
  MAILER,
  PASSWORD_HASHER,
  WEB_APP_URL,
} from "../../../../shared-kernel/tokens";
import { WORKER_REPOSITORY } from "../../worker.tokens";
import { Worker } from "../../domain/worker.entity";
import { CpfAlreadyRegisteredError, WorkerEmailAlreadyRegisteredError } from "../errors";
import { WorkerRepository } from "../ports/worker-repository.port";

export interface RegisterWorkerInput {
  cpf: string;
  nome: string;
  email: string;
  password: string;
  consent: LegalConsentInput;
  context: RequestContext;
}

export interface RegisterWorkerOutput {
  workerId: string;
}

@Injectable()
export class RegisterWorkerUseCase {
  constructor(
    @Inject(WORKER_REPOSITORY) private readonly workerRepository: WorkerRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(CONSENT_LOG) private readonly consentLog: ConsentLog,
    @Inject(MAILER) private readonly mailer: Mailer,
    @Inject(WEB_APP_URL) private readonly webAppUrl: string,
  ) {}

  async execute(input: RegisterWorkerInput): Promise<RegisterWorkerOutput> {
    const cpf = Cpf.create(input.cpf);
    const email = Email.create(input.email);
    Password.create(input.password);
    const consent = LegalConsent.accept(input.consent);

    if (await this.workerRepository.existsByCpf(cpf)) {
      throw new CpfAlreadyRegisteredError(
        `Já existe um profissional cadastrado com o CPF ${cpf.format()}`,
      );
    }
    if (await this.workerRepository.existsByEmail(email)) {
      throw new WorkerEmailAlreadyRegisteredError(
        `Já existe uma conta cadastrada com o e-mail ${email.value}`,
      );
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const worker = Worker.register({
      cpf,
      nome: input.nome,
      email,
      passwordHash,
    });

    // invariant: o aceite é gravado antes da conta — nunca existe conta sem a
    // prova do consentimento. Se o save falhar, sobra só um registro órfão de
    // aceite, inofensivo.
    await this.consentLog.append({
      subjectRole: "WORKER",
      subjectId: worker.id,
      consent,
      context: input.context,
    });
    await this.workerRepository.save(worker);

    // why: sem await — o cadastro não espera o SMTP; o Mailer nunca rejeita.
    void this.mailer.send(
      registrationConfirmationEmail({
        to: email.value,
        name: worker.nome,
        kind: "WORKER",
        webAppUrl: this.webAppUrl,
      }),
    );

    return { workerId: worker.id };
  }
}
