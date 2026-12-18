import {
  AccountSuspendedError,
  InvalidCredentialsError,
} from "../shared-kernel/application/errors";
import { AuthenticateCompanyUseCase } from "../modules/company/application/use-cases/authenticate-company.use-case";
import { AuthenticateWorkerUseCase } from "../modules/worker/application/use-cases/authenticate-worker.use-case";
import { LoginUseCase } from "./login.use-case";

type Outcome = string | Error;

function loginWith(outcomes: { worker: Outcome; company: Outcome }) {
  const calls: string[] = [];
  const stub = (name: string, outcome: Outcome) => ({
    execute: async () => {
      calls.push(name);
      if (outcome instanceof Error) throw outcome;
      return { accessToken: outcome };
    },
  });
  const useCase = new LoginUseCase(
    stub("company", outcomes.company) as unknown as AuthenticateCompanyUseCase,
    stub("worker", outcomes.worker) as unknown as AuthenticateWorkerUseCase,
  );
  return { useCase, calls };
}

const credentials = { email: "a@b.com", password: "senha-segura" };

describe("LoginUseCase", () => {
  it.each([
    [
      "profissional",
      { worker: "token-w", company: new InvalidCredentialsError() },
      { role: "WORKER", accessToken: "token-w" },
    ],
    [
      "empresa",
      { worker: new InvalidCredentialsError(), company: "token-c" },
      { role: "COMPANY", accessToken: "token-c" },
    ],
  ])("descobre sozinho que a conta é de %s", async (_name, outcomes, expected) => {
    await expect(loginWith(outcomes).useCase.execute(credentials)).resolves.toEqual(
      expected,
    );
  });

  it("pede a escolha, sem entregar token, quando a senha serve nas duas contas", async () => {
    const result = await loginWith({
      worker: "token-w",
      company: "token-c",
    }).useCase.execute(credentials);
    expect(result).toEqual({ chooseAccount: ["WORKER", "COMPANY"] });
  });

  it("com o papel informado, confere só aquela conta", async () => {
    const { useCase, calls } = loginWith({ worker: "token-w", company: "token-c" });
    await expect(useCase.execute({ ...credentials, role: "COMPANY" })).resolves.toEqual({
      role: "COMPANY",
      accessToken: "token-c",
    });
    expect(calls).toEqual(["company"]);
  });

  it("entra na conta ativa mesmo se a outra estiver suspensa", async () => {
    const { useCase } = loginWith({
      worker: new AccountSuspendedError(),
      company: "token-c",
    });
    await expect(useCase.execute(credentials)).resolves.toMatchObject({
      role: "COMPANY",
    });
  });

  it("avisa da suspensão só a quem acertou a senha", async () => {
    const { useCase } = loginWith({
      worker: new AccountSuspendedError(),
      company: new InvalidCredentialsError(),
    });
    await expect(useCase.execute(credentials)).rejects.toThrow(AccountSuspendedError);
  });

  it("recusa quando a senha não serve em nenhuma conta", async () => {
    const { useCase } = loginWith({
      worker: new InvalidCredentialsError(),
      company: new InvalidCredentialsError(),
    });
    await expect(useCase.execute(credentials)).rejects.toThrow(InvalidCredentialsError);
  });

  it("não engole erro que não seja de credencial", async () => {
    const { useCase } = loginWith({
      worker: new Error("banco fora do ar"),
      company: "token-c",
    });
    await expect(useCase.execute(credentials)).rejects.toThrow("banco fora do ar");
  });
});
