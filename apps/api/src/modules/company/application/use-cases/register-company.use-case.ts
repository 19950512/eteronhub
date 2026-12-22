import { Inject, Injectable } from "@nestjs/common";
import {
  ConsentLog,
  RequestContext,
} from "../../../../shared-kernel/application/consent-log.port";
import { registrationConfirmationEmail } from "../../../../shared-kernel/application/account-emails";
import { Mailer } from "../../../../shared-kernel/application/mailer.port";
import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { Cnpj } from "../../../../shared-kernel/domain/cnpj.vo";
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
import { COMPANY_REPOSITORY } from "../../company.tokens";
import { Company } from "../../domain/company.entity";
import { CnpjAlreadyRegisteredError, EmailAlreadyRegisteredError } from "../errors";
import { CompanyRepository } from "../ports/company-repository.port";

export interface RegisterCompanyInput {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  email: string;
  password: string;
  consent: LegalConsentInput;
  context: RequestContext;
}

export interface RegisterCompanyOutput {
  companyId: string;
}

@Injectable()
export class RegisterCompanyUseCase {
  constructor(
    @Inject(COMPANY_REPOSITORY) private readonly companyRepository: CompanyRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(CONSENT_LOG) private readonly consentLog: ConsentLog,
    @Inject(MAILER) private readonly mailer: Mailer,
    @Inject(WEB_APP_URL) private readonly webAppUrl: string,
  ) {}

  async execute(input: RegisterCompanyInput): Promise<RegisterCompanyOutput> {
    const cnpj = Cnpj.create(input.cnpj);
    const email = Email.create(input.email);
    Password.create(input.password);
    const consent = LegalConsent.accept(input.consent);

    if (await this.companyRepository.existsByCnpj(cnpj)) {
      throw new CnpjAlreadyRegisteredError(
        `Já existe uma empresa cadastrada com o CNPJ ${cnpj.format()}`,
      );
    }
    if (await this.companyRepository.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredError(
        `Já existe uma conta cadastrada com o e-mail ${email.value}`,
      );
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const company = Company.register({
      cnpj,
      razaoSocial: input.razaoSocial,
      nomeFantasia: input.nomeFantasia,
      email,
      passwordHash,
    });

    // invariant: o aceite é gravado antes da conta — nunca existe conta sem a
    // prova do consentimento. Se o save falhar, sobra só um registro órfão de
    // aceite, inofensivo.
    await this.consentLog.append({
      subjectRole: "COMPANY",
      subjectId: company.id,
      consent,
      context: input.context,
    });
    await this.companyRepository.save(company);

    // why: sem await — o cadastro não espera o SMTP; o Mailer nunca rejeita.
    void this.mailer.send(
      registrationConfirmationEmail({
        to: email.value,
        name: company.nomeFantasia ?? company.razaoSocial,
        kind: "COMPANY",
        webAppUrl: this.webAppUrl,
      }),
    );

    return { companyId: company.id };
  }
}
