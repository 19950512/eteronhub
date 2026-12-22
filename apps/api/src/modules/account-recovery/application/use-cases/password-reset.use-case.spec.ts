import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { Cnpj } from "../../../../shared-kernel/domain/cnpj.vo";
import { Cpf } from "../../../../shared-kernel/domain/cpf.vo";
import { Email } from "../../../../shared-kernel/domain/email.vo";
import { InMemoryMailer } from "../../../../shared-kernel/testing/in-memory-mailer";
import { CompanyRepository } from "../../../company/application/ports/company-repository.port";
import { Company } from "../../../company/domain/company.entity";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { Worker } from "../../../worker/domain/worker.entity";
import {
  InvalidPasswordResetTokenError,
  PasswordResetToken,
  RecoverableAccountKind,
} from "../../domain/password-reset-token";
import { PasswordResetTokenRepository } from "../ports/password-reset-token-repository.port";
import { RequestPasswordResetUseCase } from "./request-password-reset.use-case";
import { ResetPasswordUseCase } from "./reset-password.use-case";

class InMemoryTokens implements PasswordResetTokenRepository {
  readonly tokens: PasswordResetToken[] = [];

  async save(token: PasswordResetToken): Promise<void> {
    this.tokens.push(token);
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordResetToken | null> {
    const found = this.tokens.find((token) => token.tokenHash === tokenHash);
    return found ? PasswordResetToken.restore({ ...this.props(found) }) : null;
  }

  async markUsed(id: string, now: Date): Promise<boolean> {
    const index = this.tokens.findIndex((token) => token.id === id && !token.usedAt);
    if (index < 0) return false;
    this.tokens[index] = PasswordResetToken.restore({
      ...this.props(this.tokens[index]),
      usedAt: now,
    });
    return true;
  }

  async invalidatePendingFor(
    kind: RecoverableAccountKind,
    accountId: string,
    now: Date,
  ): Promise<void> {
    for (const [index, token] of this.tokens.entries()) {
      if (token.accountKind === kind && token.accountId === accountId && !token.usedAt) {
        this.tokens[index] = PasswordResetToken.restore({
          ...this.props(token),
          usedAt: now,
        });
      }
    }
  }

  private props(token: PasswordResetToken) {
    return {
      id: token.id,
      tokenHash: token.tokenHash,
      accountKind: token.accountKind,
      accountId: token.accountId,
      expiresAt: token.expiresAt,
      usedAt: token.usedAt,
      createdAt: token.createdAt,
    };
  }
}

function repositoryOf<T extends { id: string; email: Email }>(items: T[]) {
  return {
    items,
    save: async (item: T) => {
      const index = items.findIndex((existing) => existing.id === item.id);
      if (index >= 0) items[index] = item;
      else items.push(item);
    },
    findById: async (id: string) => items.find((item) => item.id === id) ?? null,
    findByEmail: async (email: Email) =>
      items.find((item) => item.email.equals(email)) ?? null,
  };
}

const hasher: PasswordHasher = {
  hash: async (plain) => `hashed:${plain}`,
  compare: async (plain, hash) => hash === `hashed:${plain}`,
};

const SHARED_EMAIL = "pessoa@teste.com";
const NOW = new Date("2026-12-22T12:00:00Z");

function setup(options: { worker?: boolean; company?: boolean } = {}) {
  const workers: Worker[] = [];
  const companies: Company[] = [];
  if (options.worker ?? true) {
    workers.push(
      Worker.register({
        cpf: Cpf.create("529.982.247-25"),
        nome: "Pessoa",
        email: Email.create(SHARED_EMAIL),
        passwordHash: "hashed:senha-antiga",
      }),
    );
  }
  if (options.company) {
    companies.push(
      Company.register({
        cnpj: Cnpj.create("11.222.333/0001-81"),
        razaoSocial: "Metalúrgica Teste",
        email: Email.create(SHARED_EMAIL),
        passwordHash: "hashed:senha-da-empresa",
      }),
    );
  }
  const workerRepository = repositoryOf(workers);
  const companyRepository = repositoryOf(companies);
  const tokens = new InMemoryTokens();
  const mailer = new InMemoryMailer();
  const request = new RequestPasswordResetUseCase(
    workerRepository as unknown as WorkerRepository,
    companyRepository as unknown as CompanyRepository,
    tokens,
    mailer,
    "https://site.test",
  );
  const reset = new ResetPasswordUseCase(
    workerRepository as unknown as WorkerRepository,
    companyRepository as unknown as CompanyRepository,
    tokens,
    hasher,
  );
  return { workers, companies, tokens, mailer, request, reset };
}

function secretsFrom(mailer: InMemoryMailer): string[] {
  return [...mailer.sent[0].text.matchAll(/#token=([\w-]+)/g)].map((match) => match[1]);
}

describe("RequestPasswordResetUseCase", () => {
  it("envia um link de uso único e guarda só o hash do segredo", async () => {
    const { request, mailer, tokens } = setup();

    await request.execute({ email: "PESSOA@teste.com" }, NOW);

    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0].to).toBe(SHARED_EMAIL);
    const [secret] = secretsFrom(mailer);
    expect(mailer.sent[0].text).toContain(
      `https://site.test/redefinir-senha#token=${secret}`,
    );
    expect(tokens.tokens).toHaveLength(1);
    expect(tokens.tokens[0].tokenHash).toBe(PasswordResetToken.hashSecret(secret));
    expect(tokens.tokens[0].tokenHash).not.toContain(secret);
  });

  it("não envia nada nem acusa erro para e-mail sem conta", async () => {
    const { request, mailer, tokens } = setup({ worker: false });

    await expect(
      request.execute({ email: "ninguem@teste.com" }, NOW),
    ).resolves.toBeUndefined();
    expect(mailer.sent).toHaveLength(0);
    expect(tokens.tokens).toHaveLength(0);
  });

  it("manda um link para cada conta quando o e-mail tem profissional e empresa", async () => {
    const { request, mailer, tokens } = setup({ company: true });

    await request.execute({ email: SHARED_EMAIL }, NOW);

    expect(mailer.sent).toHaveLength(1);
    expect(secretsFrom(mailer)).toHaveLength(2);
    expect(tokens.tokens.map((token) => token.accountKind).sort()).toEqual([
      "COMPANY",
      "WORKER",
    ]);
  });

  it("ignora conta suspensa", async () => {
    const { request, mailer, workers } = setup();
    workers[0].suspend();

    await request.execute({ email: SHARED_EMAIL }, NOW);

    expect(mailer.sent).toHaveLength(0);
  });
});

describe("ResetPasswordUseCase", () => {
  async function issuedSecret(context: ReturnType<typeof setup>): Promise<string> {
    await context.request.execute({ email: SHARED_EMAIL }, NOW);
    return secretsFrom(context.mailer)[0];
  }

  it("troca a senha com um link válido", async () => {
    const context = setup();
    const token = await issuedSecret(context);

    await context.reset.execute({ token, password: "senha-nova-123" }, NOW);

    expect(context.workers[0].passwordHash).toBe("hashed:senha-nova-123");
  });

  it("recusa o mesmo link na segunda vez", async () => {
    const context = setup();
    const token = await issuedSecret(context);
    await context.reset.execute({ token, password: "senha-nova-123" }, NOW);

    await expect(
      context.reset.execute({ token, password: "outra-senha-456" }, NOW),
    ).rejects.toThrow(InvalidPasswordResetTokenError);
    expect(context.workers[0].passwordHash).toBe("hashed:senha-nova-123");
  });

  it("recusa link expirado", async () => {
    const context = setup();
    const token = await issuedSecret(context);
    const later = new Date(NOW.getTime() + 61 * 60_000);

    await expect(
      context.reset.execute({ token, password: "senha-nova-123" }, later),
    ).rejects.toThrow(InvalidPasswordResetTokenError);
    expect(context.workers[0].passwordHash).toBe("hashed:senha-antiga");
  });

  it("recusa segredo desconhecido", async () => {
    const context = setup();

    await expect(
      context.reset.execute({ token: "inventado", password: "senha-nova-123" }, NOW),
    ).rejects.toThrow(InvalidPasswordResetTokenError);
  });

  it("valida a senha nova antes de gastar o link", async () => {
    const context = setup();
    const token = await issuedSecret(context);

    await expect(
      context.reset.execute({ token, password: "curta" }, NOW),
    ).rejects.toThrow("pelo menos 8");
    await context.reset.execute({ token, password: "senha-nova-123" }, NOW);
    expect(context.workers[0].passwordHash).toBe("hashed:senha-nova-123");
  });

  it("invalida os outros links pendentes da conta", async () => {
    const context = setup();
    await context.request.execute({ email: SHARED_EMAIL }, NOW);
    await context.request.execute({ email: SHARED_EMAIL }, NOW);
    const first = secretsFrom({ sent: [context.mailer.sent[0]] } as InMemoryMailer)[0];
    const second = secretsFrom({ sent: [context.mailer.sent[1]] } as InMemoryMailer)[0];

    await context.reset.execute({ token: second, password: "senha-nova-123" }, NOW);

    await expect(
      context.reset.execute({ token: first, password: "outra-senha-456" }, NOW),
    ).rejects.toThrow(InvalidPasswordResetTokenError);
  });

  it("troca só a senha da conta do link, mesmo com o e-mail em duas contas", async () => {
    const context = setup({ company: true });
    await context.request.execute({ email: SHARED_EMAIL }, NOW);
    const companyToken = context.tokens.tokens.find((t) => t.accountKind === "COMPANY");
    const secret = secretsFrom(context.mailer).find(
      (candidate) => PasswordResetToken.hashSecret(candidate) === companyToken?.tokenHash,
    ) as string;

    await context.reset.execute({ token: secret, password: "senha-nova-123" }, NOW);

    expect(context.companies[0].passwordHash).toBe("hashed:senha-nova-123");
    expect(context.workers[0].passwordHash).toBe("hashed:senha-antiga");
  });

  it("recusa o link se a conta foi suspensa depois do pedido", async () => {
    const context = setup();
    const token = await issuedSecret(context);
    context.workers[0].suspend();

    await expect(
      context.reset.execute({ token, password: "senha-nova-123" }, NOW),
    ).rejects.toThrow(InvalidPasswordResetTokenError);
  });
});
