import { randomUUID } from "node:crypto";
import { createIntegrationPrisma } from "../../../../infra/prisma/testing/integration-prisma";
import { CreditAmount } from "../../../../shared-kernel/domain/credit-amount.vo";
import { InsufficientCreditsError } from "../../../credit/domain/credit-wallet.entity";
import { JobPostingNotAvailableForUnlockError } from "../../application/errors";
import { PrismaJobUnlockWriter } from "./prisma-job-unlock.writer";

describe("PrismaJobUnlockWriter (Postgres)", () => {
  const prisma = createIntegrationPrisma();
  const writer = new PrismaJobUnlockWriter(prisma);
  const workerIds: string[] = [];
  const jobPostingIds: string[] = [];

  afterAll(async () => {
    const wallets = await prisma.creditWallet.findMany({
      where: { workerId: { in: workerIds } },
    });
    await prisma.creditTransaction.deleteMany({
      where: { walletId: { in: wallets.map((w) => w.id) } },
    });
    await prisma.jobUnlock.deleteMany({ where: { workerId: { in: workerIds } } });
    await prisma.creditWallet.deleteMany({ where: { workerId: { in: workerIds } } });
    await prisma.jobPosting.deleteMany({ where: { id: { in: jobPostingIds } } });
    await prisma.$disconnect();
  });

  async function workerWithBalance(balance: number): Promise<string> {
    const workerId = `it-worker-${randomUUID()}`;
    workerIds.push(workerId);
    await prisma.creditWallet.create({ data: { id: randomUUID(), workerId, balance } });
    return workerId;
  }

  async function jobPostingWithStatus(status: "PUBLISHED" | "CLOSED"): Promise<string> {
    const id = `it-job-${randomUUID()}`;
    jobPostingIds.push(id);
    await prisma.jobPosting.create({
      data: {
        id,
        ownerRole: "WORKER",
        ownerId: `it-owner-${randomUUID()}`,
        kind: "SERVICE",
        title: "Detalhamento de mezanino",
        description: "Serviço de teste",
        requirements: "Nenhum",
        location: "Limeira/SP",
        contactEmail: "contato@teste.com",
        unlockCost: 10,
        status,
      },
    });
    return id;
  }

  async function unlock(workerId: string, cost: number) {
    return writer.unlock({
      workerId,
      jobPostingId: await jobPostingWithStatus("PUBLISHED"),
      unlockCost: CreditAmount.of(cost),
    });
  }

  async function expectNothingCharged(workerId: string, balance: number): Promise<void> {
    const wallet = await prisma.creditWallet.findUniqueOrThrow({ where: { workerId } });
    expect(wallet.balance).toBe(balance);
    expect(await prisma.jobUnlock.count({ where: { workerId } })).toBe(0);
    expect(await prisma.creditTransaction.count({ where: { walletId: wallet.id } })).toBe(
      0,
    );
  }

  it("com saldo para um só desbloqueio, dois desbloqueios concorrentes de vagas diferentes: só um passa", async () => {
    const workerId = await workerWithBalance(10);

    const results = await Promise.allSettled([
      unlock(workerId, 10),
      unlock(workerId, 10),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find(
      (r): r is PromiseRejectedResult => r.status === "rejected",
    );
    expect(rejected?.reason).toBeInstanceOf(InsufficientCreditsError);
    const wallet = await prisma.creditWallet.findUniqueOrThrow({ where: { workerId } });
    expect(wallet.balance).toBe(0);
    expect(await prisma.jobUnlock.count({ where: { workerId } })).toBe(1);
  });

  it("muitos desbloqueios concorrentes nunca deixam o saldo negativo nem cobram sem registrar", async () => {
    const workerId = await workerWithBalance(10);

    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => unlock(workerId, 3)),
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    expect(succeeded).toBe(3);
    const wallet = await prisma.creditWallet.findUniqueOrThrow({ where: { workerId } });
    expect(wallet.balance).toBe(1);
    expect(await prisma.jobUnlock.count({ where: { workerId } })).toBe(succeeded);
    const debits = await prisma.creditTransaction.count({
      where: { walletId: wallet.id, type: "DEBIT" },
    });
    expect(debits).toBe(succeeded);
  });

  it("não cobra por oportunidade que já foi encerrada ou apagada", async () => {
    const workerId = await workerWithBalance(10);
    const closedId = await jobPostingWithStatus("CLOSED");

    for (const jobPostingId of [closedId, `it-job-${randomUUID()}`]) {
      await expect(
        writer.unlock({ workerId, jobPostingId, unlockCost: CreditAmount.of(10) }),
      ).rejects.toBeInstanceOf(JobPostingNotAvailableForUnlockError);
    }

    await expectNothingCharged(workerId, 10);
  });

  it("não cobra quando a oportunidade é encerrada ao mesmo tempo que o desbloqueio", async () => {
    const workerId = await workerWithBalance(10);
    const jobPostingId = await jobPostingWithStatus("PUBLISHED");
    let pendingUnlock: Promise<unknown> = Promise.resolve();

    await prisma.$transaction(async (tx) => {
      await tx.jobPosting.update({
        where: { id: jobPostingId },
        data: { status: "CLOSED" },
      });
      pendingUnlock = writer
        .unlock({ workerId, jobPostingId, unlockCost: CreditAmount.of(10) })
        .catch((error: unknown) => error);
      // why: dá tempo de o desbloqueio chegar à trava antes do commit do encerramento.
      await new Promise((resolve) => setTimeout(resolve, 300));
    });

    expect(await pendingUnlock).toBeInstanceOf(JobPostingNotAvailableForUnlockError);
    await expectNothingCharged(workerId, 10);
  });
});
