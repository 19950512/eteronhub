import { PasswordHasher } from "../../../../shared-kernel/application/password-hasher.port";
import { Cpf } from "../../../../shared-kernel/domain/cpf.vo";
import { Email } from "../../../../shared-kernel/domain/email.vo";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { PhoneNumber } from "../../../../shared-kernel/domain/phone-number.vo";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { Worker, WorkerAccountDeletedError } from "../../../worker/domain/worker.entity";
import { DeleteOwnerProjectsUseCase } from "../../../project/application/use-cases/manage-own-projects.use-case";
import { Project } from "../../../project/domain/project.entity";
import { InMemoryProjectRepository } from "../../../project/testing/in-memory-project.repository";
import { InMemoryObjectStorage } from "../../../../shared-kernel/testing/in-memory-object-storage";
import { CreditAmount } from "../../../../shared-kernel/domain/credit-amount.vo";
import { ContactInfo } from "../../../job-posting/domain/contact-info.vo";
import { JobPosting } from "../../../job-posting/domain/job-posting.entity";
import { InMemoryJobPostingRepository } from "../../../job-posting/testing/in-memory-job-posting.repository";
import { JobUnlockRepository } from "../../../job-unlock/application/ports/job-unlock-repository.port";
import { AccountNotFoundError, DeletionPasswordMismatchError } from "../errors";
import { DeleteWorkerAccountUseCase } from "./delete-worker-account.use-case";

class InMemoryWorkerRepository implements WorkerRepository {
  readonly workers = new Map<string, Worker>();

  async save(worker: Worker): Promise<void> {
    this.workers.set(worker.id, worker);
  }

  async findById(id: string): Promise<Worker | null> {
    return this.workers.get(id) ?? null;
  }

  async findByCpf(cpf: Cpf): Promise<Worker | null> {
    return [...this.workers.values()].find((w) => w.cpf.equals(cpf)) ?? null;
  }

  async findByEmail(email: Email): Promise<Worker | null> {
    return [...this.workers.values()].find((w) => w.email.equals(email)) ?? null;
  }

  async existsByCpf(cpf: Cpf): Promise<boolean> {
    return (await this.findByCpf(cpf)) !== null;
  }

  async existsByEmail(email: Email): Promise<boolean> {
    return (await this.findByEmail(email)) !== null;
  }
}

class FakePasswordHasher implements PasswordHasher {
  async hash(plainText: string): Promise<string> {
    return `hashed:${plainText}`;
  }

  async compare(plainText: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plainText}`;
  }
}

function registeredWorker(): Worker {
  const worker = Worker.register({
    cpf: Cpf.create("529.982.247-25"),
    nome: "Maria Soldadora",
    email: Email.create("maria@exemplo.com"),
    passwordHash: "hashed:senha-segura",
  });
  worker.updateProfile({
    phone: PhoneNumber.create("(31) 99999-1234"),
    bio: "Soldadora TIG há 10 anos",
    segments: ["GALPOES"],
    softwares: [],
  });
  return worker;
}

function unlocksOf(...jobPostingIds: string[]): JobUnlockRepository {
  return {
    findByWorkerAndJobPosting: async () => null,
    findByWorker: async () => [],
    existsForJobPosting: async (id) => jobPostingIds.includes(id),
  };
}

function opportunityFrom(workerId: string): JobPosting {
  const jobPosting = JobPosting.create(
    { role: "WORKER", id: workerId },
    {
      kind: "SERVICE",
      title: "Apoio em detalhamento",
      description: "Detalhamento de galpão em Tekla",
      requirements: "Tekla",
      salaryRange: null,
      location: "Limeira, SP",
      contactInfo: ContactInfo.create({ email: "maria@exemplo.com" }),
      unlockCost: CreditAmount.of(5),
    },
  );
  jobPosting.submitForModeration();
  jobPosting.approve(new Date("2026-11-01T00:00:00Z"), new Date("2026-12-01T00:00:00Z"));
  return jobPosting;
}

function noProjects(): DeleteOwnerProjectsUseCase {
  return new DeleteOwnerProjectsUseCase(
    new InMemoryProjectRepository(),
    new InMemoryObjectStorage(),
  );
}

describe("DeleteWorkerAccountUseCase", () => {
  const now = new Date("2026-11-25T12:00:00Z");

  it("anonimiza os dados pessoais e encerra a conta, mantendo o CPF", async () => {
    const repository = new InMemoryWorkerRepository();
    const worker = registeredWorker();
    await repository.save(worker);
    const useCase = new DeleteWorkerAccountUseCase(
      repository,
      new InMemoryJobPostingRepository(),
      unlocksOf(),
      new FakePasswordHasher(),
      noProjects(),
    );

    await useCase.execute(worker.id, "senha-segura", now);

    const deleted = await repository.findById(worker.id);
    expect(deleted?.status).toBe("DELETED");
    expect(deleted?.deletedAt).toEqual(now);
    expect(deleted?.nome).toBe("Conta excluída");
    expect(deleted?.email.value).not.toContain("maria");
    expect(deleted?.phone).toBeNull();
    expect(deleted?.bio).toBeNull();
    expect(deleted?.segments).toEqual([]);
    expect(deleted?.cpf.value).toBe("52998224725");
    expect(await repository.existsByEmail(Email.create("maria@exemplo.com"))).toBe(false);
  });

  it("não exclui com a senha errada", async () => {
    const repository = new InMemoryWorkerRepository();
    const worker = registeredWorker();
    await repository.save(worker);
    const useCase = new DeleteWorkerAccountUseCase(
      repository,
      new InMemoryJobPostingRepository(),
      unlocksOf(),
      new FakePasswordHasher(),
      noProjects(),
    );

    await expect(useCase.execute(worker.id, "outra-senha", now)).rejects.toThrow(
      DeletionPasswordMismatchError,
    );
    expect((await repository.findById(worker.id))?.status).toBe("ACTIVE");
  });

  it("falha para conta inexistente", async () => {
    const useCase = new DeleteWorkerAccountUseCase(
      new InMemoryWorkerRepository(),
      new InMemoryJobPostingRepository(),
      unlocksOf(),
      new FakePasswordHasher(),
      noProjects(),
    );
    await expect(useCase.execute("nao-existe", "senha-segura", now)).rejects.toThrow(
      AccountNotFoundError,
    );
  });

  it("apaga os projetos do trabalhador e limpa o perfil público", async () => {
    const repository = new InMemoryWorkerRepository();
    const worker = registeredWorker();
    worker.updateProfile({
      phone: null,
      bio: null,
      segments: [],
      softwares: [],
      headline: "Soldadora TIG",
      areas: ["FABRICACAO"],
      city: "Betim",
      state: BrazilianState.create("MG"),
      publicProfile: true,
    });
    await repository.save(worker);
    const projects = new InMemoryProjectRepository();
    const storage = new InMemoryObjectStorage();
    const project = Project.create(
      { role: "WORKER", id: worker.id },
      {
        title: "Mezanino metálico",
        description: "Soldagem completa de mezanino em perfil W para loja.",
        area: "FABRICACAO",
        city: null,
        state: null,
        year: null,
      },
      now,
    );
    await projects.save(project);
    const useCase = new DeleteWorkerAccountUseCase(
      repository,
      new InMemoryJobPostingRepository(),
      unlocksOf(),
      new FakePasswordHasher(),
      new DeleteOwnerProjectsUseCase(projects, storage),
    );

    await useCase.execute(worker.id, "senha-segura", now);

    expect(projects.projects.size).toBe(0);
    const deleted = await repository.findById(worker.id);
    expect(deleted?.publicProfile).toBe(false);
    expect(deleted?.headline).toBeNull();
    expect(deleted?.city).toBeNull();
    expect(deleted?.state).toBeNull();
  });

  it("apaga a oportunidade que ninguém desbloqueou e só encerra a que alguém pagou", async () => {
    const repository = new InMemoryWorkerRepository();
    const worker = registeredWorker();
    await repository.save(worker);
    const jobs = new InMemoryJobPostingRepository();
    const paid = opportunityFrom(worker.id);
    const unseen = opportunityFrom(worker.id);
    const fromSomeoneElse = opportunityFrom("outra-pessoa");
    for (const job of [paid, unseen, fromSomeoneElse]) await jobs.save(job);

    await new DeleteWorkerAccountUseCase(
      repository,
      jobs,
      unlocksOf(paid.id),
      new FakePasswordHasher(),
      noProjects(),
    ).execute(worker.id, "senha-segura", now);

    expect(await jobs.findById(unseen.id)).toBeNull();
    expect((await jobs.findById(paid.id))?.status).toBe("CLOSED");
    expect((await jobs.findById(fromSomeoneElse.id))?.status).toBe("PUBLISHED");
  });

  it("conta excluída não pode ser suspensa nem reativada pelo admin", async () => {
    const worker = registeredWorker();
    worker.deleteAccount(now);
    expect(() => worker.suspend()).toThrow(WorkerAccountDeletedError);
    expect(() => worker.reactivate()).toThrow(WorkerAccountDeletedError);
    expect(() => worker.deleteAccount(now)).toThrow(WorkerAccountDeletedError);
  });
});
