import { Injectable } from "@nestjs/common";
import {
  AccountSuspendedError,
  InvalidCredentialsError,
} from "../shared-kernel/application/errors";
import { AuthenticateCompanyUseCase } from "../modules/company/application/use-cases/authenticate-company.use-case";
import { AuthenticateWorkerUseCase } from "../modules/worker/application/use-cases/authenticate-worker.use-case";

export type LoginRole = "COMPANY" | "WORKER";

export interface LoginInput {
  email: string;
  password: string;
  role?: LoginRole;
}

export type LoginOutput =
  { role: LoginRole; accessToken: string } | { chooseAccount: LoginRole[] };

const ROLES: LoginRole[] = ["WORKER", "COMPANY"];

// why: um login só para os dois tipos de conta. O mesmo e-mail pode ter uma
// conta de profissional e uma de empresa; a senha decide qual é, e só quando ela
// serve nas duas a tela pergunta em qual entrar.
@Injectable()
export class LoginUseCase {
  constructor(
    private readonly authenticateCompany: AuthenticateCompanyUseCase,
    private readonly authenticateWorker: AuthenticateWorkerUseCase,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const matches: { role: LoginRole; accessToken: string }[] = [];
    let suspended: AccountSuspendedError | null = null;

    for (const role of input.role ? [input.role] : ROLES) {
      try {
        matches.push({ role, accessToken: await this.authenticate(role, input) });
      } catch (error) {
        if (error instanceof AccountSuspendedError) suspended = error;
        else if (!(error instanceof InvalidCredentialsError)) throw error;
      }
    }

    if (matches.length > 1) {
      return { chooseAccount: matches.map((match) => match.role) };
    }
    if (matches.length === 1) {
      return matches[0];
    }
    throw suspended ?? new InvalidCredentialsError();
  }

  private async authenticate(role: LoginRole, input: LoginInput): Promise<string> {
    const credentials = { email: input.email, password: input.password };
    const { accessToken } =
      role === "COMPANY"
        ? await this.authenticateCompany.execute(credentials)
        : await this.authenticateWorker.execute(credentials);
    return accessToken;
  }
}
