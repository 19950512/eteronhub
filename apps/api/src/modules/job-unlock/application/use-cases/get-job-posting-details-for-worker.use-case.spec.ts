import { CreditAmount } from "../../../../shared-kernel/domain/credit-amount.vo";
import { Cnpj } from "../../../../shared-kernel/domain/cnpj.vo";
import { Email } from "../../../../shared-kernel/domain/email.vo";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { PhoneNumber } from "../../../../shared-kernel/domain/phone-number.vo";
import { CompanyRepository } from "../../../company/application/ports/company-repository.port";
import { Company } from "../../../company/domain/company.entity";
import { Website } from "../../../company/domain/website.vo";
import {
  JobPostingFilter,
  JobPostingRepository,
} from "../../../job-posting/application/ports/job-posting-repository.port";
import { ContactInfo } from "../../../job-posting/domain/contact-info.vo";
import { JobPosting } from "../../../job-posting/domain/job-posting.entity";
import { JobPostingOwner } from "../../../job-posting/domain/job-posting-owner";
import { SalaryRange } from "../../../job-posting/domain/salary-range.vo";
import { Cpf } from "../../../../shared-kernel/domain/cpf.vo";
import { WorkerRepository } from "../../../worker/application/ports/worker-repository.port";
import { Worker } from "../../../worker/domain/worker.entity";
import { JobUnlock } from "../../domain/job-unlock.entity";
import { JobUnlockRepository } from "../ports/job-unlock-repository.port";
import { GetJobPostingDetailsForWorkerUseCase } from "./get-job-posting-details-for-worker.use-case";

class StubJobPostingRepository implements JobPostingRepository {
  constructor(private readonly jobPosting: JobPosting | null) {}
  async save(): Promise<void> {}
  async findById(): Promise<JobPosting | null> {
    return this.jobPosting;
  }
  async delete(): Promise<void> {}
  async findByOwner(): Promise<JobPosting[]> {
    return [];
  }
  async findPublished(_filter?: JobPostingFilter): Promise<JobPosting[]> {
    return [];
  }
  async findPendingModeration(): Promise<JobPosting[]> {
    return [];
  }
  async findExpiredPublished(): Promise<JobPosting[]> {
    return [];
  }
}

class StubJobUnlockRepository implements JobUnlockRepository {
  constructor(private readonly unlock: JobUnlock | null) {}
  async findByWorkerAndJobPosting(): Promise<JobUnlock | null> {
    return this.unlock;
  }
  async findByWorker(): Promise<JobUnlock[]> {
    return this.unlock ? [this.unlock] : [];
  }
  async existsForJobPosting(): Promise<boolean> {
    return this.unlock !== null;
  }
}

class StubCompanyRepository implements CompanyRepository {
  constructor(private readonly company: Company | null) {}
  async save(): Promise<void> {}
  async findById(): Promise<Company | null> {
    return this.company;
  }
  async findByCnpj(): Promise<Company | null> {
    return this.company;
  }
  async findByEmail(): Promise<Company | null> {
    return this.company;
  }
  async existsByCnpj(): Promise<boolean> {
    return false;
  }
  async existsByEmail(): Promise<boolean> {
    return false;
  }
}

function jobPostingFixture(
  status: "PUBLISHED" | "CLOSED" | "DRAFT" = "PUBLISHED",
  owner: JobPostingOwner = { role: "COMPANY", id: "company-1" },
): JobPosting {
  return JobPosting.restore({
    id: "job-1",
    owner,
    kind: "JOB",
    title: "Vaga de teste",
    description: "Descrição",
    requirements: "Requisitos",
    salaryRange: SalaryRange.create(300000, 500000),
    location: "Remoto",
    contactInfo: ContactInfo.create({ email: "vagas@empresa.com" }),
    unlockCost: CreditAmount.of(10),
    status,
    rejectionReason: null,
    publishedAt: new Date(),
    expiresAt: new Date(Date.now() + 60_000),
    createdAt: new Date(),
  });
}

function companyFixture(): Company {
  return Company.restore({
    id: "company-1",
    cnpj: Cnpj.create("11222333000181"),
    razaoSocial: "Empresa Teste LTDA",
    nomeFantasia: "Empresa Teste",
    email: Email.create("contato@empresa-teste.com"),
    passwordHash: "hash",
    status: "ACTIVE",
    sector: "ESTRUTURA_METALICA",
    city: "São Paulo",
    state: BrazilianState.create("SP"),
    whatsapp: PhoneNumber.create("11987654321"),
    website: Website.create("empresa-teste.com.br"),
    description: null,
    services: [],
    areas: [],
    areaOther: null,
    publicProfile: false,
    createdAt: new Date(),
  });
}

const workerRepository = {
  findById: async () =>
    Worker.register({
      cpf: Cpf.create("529.982.247-25"),
      nome: "Maria Projetista",
      email: Email.create("maria@exemplo.com"),
      passwordHash: "hash",
    }),
} as unknown as WorkerRepository;

describe("GetJobPostingDetailsForWorkerUseCase", () => {
  describe("oportunidade publicada por um profissional", () => {
    const owner: JobPostingOwner = { role: "WORKER", id: "worker-9" };

    it("não revela nome nem contato de quem publicou antes do desbloqueio", async () => {
      const result = await new GetJobPostingDetailsForWorkerUseCase(
        new StubJobUnlockRepository(null),
        new StubJobPostingRepository(jobPostingFixture("PUBLISHED", owner)),
        new StubCompanyRepository(null),
        workerRepository,
      ).execute("worker-1", "job-1");

      expect(result).toMatchObject({ publishedBy: "WORKER" });
      const serialized = JSON.stringify(result);
      expect(serialized).not.toContain("Maria");
      expect(serialized).not.toContain("worker-9");
      expect(serialized).not.toContain("vagas@empresa.com");
    });

    it("mostra o nome do profissional a quem desbloqueou", async () => {
      const unlock = JobUnlock.create({
        workerId: "worker-1",
        jobPostingId: "job-1",
        creditsSpent: CreditAmount.of(10),
      });
      const result = await new GetJobPostingDetailsForWorkerUseCase(
        new StubJobUnlockRepository(unlock),
        new StubJobPostingRepository(jobPostingFixture("PUBLISHED", owner)),
        new StubCompanyRepository(null),
        workerRepository,
      ).execute("worker-1", "job-1");

      expect(result).toMatchObject({ publisherName: "Maria Projetista", isOwner: false });
    });

    it("mostra tudo a quem publicou, sem desbloqueio e mesmo em rascunho", async () => {
      const result = await new GetJobPostingDetailsForWorkerUseCase(
        new StubJobUnlockRepository(null),
        new StubJobPostingRepository(jobPostingFixture("DRAFT", owner)),
        new StubCompanyRepository(null),
        workerRepository,
      ).execute("worker-9", "job-1");

      expect(result).toMatchObject({
        isOwner: true,
        contactInfo: { email: "vagas@empresa.com" },
      });
    });
  });

  it("retorna a visão anonimizada quando o trabalhador não desbloqueou a vaga", async () => {
    const useCase = new GetJobPostingDetailsForWorkerUseCase(
      new StubJobUnlockRepository(null),
      new StubJobPostingRepository(jobPostingFixture()),
      new StubCompanyRepository(companyFixture()),
      workerRepository,
    );

    const result = await useCase.execute("worker-1", "job-1");
    expect(result).not.toHaveProperty("publisherName");
    expect(result).not.toHaveProperty("contactInfo");
  });

  it("retorna a visão desbloqueada (com nome da empresa e contato) quando já desbloqueou", async () => {
    const unlock = JobUnlock.create({
      workerId: "worker-1",
      jobPostingId: "job-1",
      creditsSpent: CreditAmount.of(10),
    });
    const useCase = new GetJobPostingDetailsForWorkerUseCase(
      new StubJobUnlockRepository(unlock),
      new StubJobPostingRepository(jobPostingFixture()),
      new StubCompanyRepository(companyFixture()),
      workerRepository,
    );

    const result = await useCase.execute("worker-1", "job-1");
    expect((result as { publisherName: string }).publisherName).toBe("Empresa Teste");
    expect((result as { contactInfo: { email: string | null } }).contactInfo.email).toBe(
      "vagas@empresa.com",
    );
  });

  it("não expõe dados do perfil da empresa (CNPJ, WhatsApp, site) mesmo após o desbloqueio", async () => {
    const unlock = JobUnlock.create({
      workerId: "worker-1",
      jobPostingId: "job-1",
      creditsSpent: CreditAmount.of(10),
    });
    const useCase = new GetJobPostingDetailsForWorkerUseCase(
      new StubJobUnlockRepository(unlock),
      new StubJobPostingRepository(jobPostingFixture()),
      new StubCompanyRepository(companyFixture()),
      workerRepository,
    );

    const serialized = JSON.stringify(await useCase.execute("worker-1", "job-1"));
    expect(serialized).not.toContain("11222333000181");
    expect(serialized).not.toContain("11987654321");
    expect(serialized).not.toContain("empresa-teste.com.br");
  });

  it("mantém acesso à vaga desbloqueada mesmo depois de encerrada (regra 22)", async () => {
    const unlock = JobUnlock.create({
      workerId: "worker-1",
      jobPostingId: "job-1",
      creditsSpent: CreditAmount.of(10),
    });
    const useCase = new GetJobPostingDetailsForWorkerUseCase(
      new StubJobUnlockRepository(unlock),
      new StubJobPostingRepository(jobPostingFixture("CLOSED")),
      new StubCompanyRepository(companyFixture()),
      workerRepository,
    );

    const result = await useCase.execute("worker-1", "job-1");
    expect((result as { publisherName: string }).publisherName).toBe("Empresa Teste");
  });
});
