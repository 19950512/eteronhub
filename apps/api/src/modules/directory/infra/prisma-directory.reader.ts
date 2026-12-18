import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "../../../infra/prisma/prisma.service";
import { Page } from "../../../shared-kernel/application/page";
import {
  DirectoryFilter,
  DirectoryReader,
  PublicCompany,
  PublicProfessional,
} from "../application/ports/directory-reader.port";

// invariant: select explícito, campo a campo — um findMany sem select traria
// CPF, e-mail, telefone e hash de senha para dentro do processo.
const PROFESSIONAL_SELECT = {
  id: true,
  nome: true,
  headline: true,
  areas: true,
  areaOther: true,
  city: true,
  state: true,
  bio: true,
  segments: true,
  segmentOther: true,
  softwares: true,
  createdAt: true,
} satisfies Prisma.WorkerSelect;

const COMPANY_SELECT = {
  id: true,
  nomeFantasia: true,
  razaoSocial: true,
  sector: true,
  areas: true,
  areaOther: true,
  city: true,
  state: true,
  description: true,
  services: true,
  createdAt: true,
} satisfies Prisma.CompanySelect;

type ProfessionalRow = Prisma.WorkerGetPayload<{ select: typeof PROFESSIONAL_SELECT }>;
type CompanyRow = Prisma.CompanyGetPayload<{ select: typeof COMPANY_SELECT }>;

// why: leitura que só serve à vitrine pública — consulta direta, como o
// PrismaPersonalDataReader, em vez de carregar agregados inteiros.
@Injectable()
export class PrismaDirectoryReader implements DirectoryReader {
  constructor(private readonly prisma: PrismaService) {}

  async findProfessionals(filter: DirectoryFilter): Promise<Page<PublicProfessional>> {
    const where: Prisma.WorkerWhereInput = {
      ...this.publicWorker(),
      ...(filter.area ? { areas: { has: filter.area } } : {}),
      ...(filter.state ? { state: filter.state } : {}),
      ...(filter.search
        ? {
            OR: [
              { nome: { contains: filter.search, mode: "insensitive" } },
              { headline: { contains: filter.search, mode: "insensitive" } },
              { areaOther: { contains: filter.search, mode: "insensitive" } },
              { segmentOther: { contains: filter.search, mode: "insensitive" } },
              { city: { contains: filter.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.worker.count({ where }),
      this.prisma.worker.findMany({
        where,
        select: PROFESSIONAL_SELECT,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        skip: (filter.page - 1) * filter.pageSize,
        take: filter.pageSize,
      }),
    ]);
    return {
      items: rows.map((row) => this.toProfessional(row)),
      total,
      page: filter.page,
      pageSize: filter.pageSize,
    };
  }

  async findProfessional(id: string): Promise<PublicProfessional | null> {
    const row = await this.prisma.worker.findFirst({
      where: { id, ...this.publicWorker() },
      select: PROFESSIONAL_SELECT,
    });
    return row ? this.toProfessional(row) : null;
  }

  async findCompanies(filter: DirectoryFilter): Promise<Page<PublicCompany>> {
    const where: Prisma.CompanyWhereInput = {
      ...this.publicCompany(),
      ...(filter.area ? { areas: { has: filter.area } } : {}),
      ...(filter.state ? { state: filter.state } : {}),
      ...(filter.search
        ? {
            OR: [
              { nomeFantasia: { contains: filter.search, mode: "insensitive" } },
              { razaoSocial: { contains: filter.search, mode: "insensitive" } },
              { city: { contains: filter.search, mode: "insensitive" } },
              { description: { contains: filter.search, mode: "insensitive" } },
              { areaOther: { contains: filter.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.company.count({ where }),
      this.prisma.company.findMany({
        where,
        select: COMPANY_SELECT,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        skip: (filter.page - 1) * filter.pageSize,
        take: filter.pageSize,
      }),
    ]);
    return {
      items: rows.map((row) => this.toCompany(row)),
      total,
      page: filter.page,
      pageSize: filter.pageSize,
    };
  }

  async findCompany(id: string): Promise<PublicCompany | null> {
    const row = await this.prisma.company.findFirst({
      where: { id, ...this.publicCompany() },
      select: COMPANY_SELECT,
    });
    return row ? this.toCompany(row) : null;
  }

  // invariant: as entidades exigem esses campos para ligar o perfil público;
  // o filtro repete a regra para nunca mostrar um registro incompleto.
  private publicWorker(): Prisma.WorkerWhereInput {
    return {
      status: "ACTIVE",
      publicProfile: true,
      headline: { not: null },
      areas: { isEmpty: false },
      city: { not: null },
      state: { not: null },
    };
  }

  private publicCompany(): Prisma.CompanyWhereInput {
    return {
      status: "ACTIVE",
      publicProfile: true,
      areas: { isEmpty: false },
      city: { not: null },
      state: { not: null },
      description: { not: null },
    };
  }

  private toProfessional(row: ProfessionalRow): PublicProfessional {
    const softwares = Array.isArray(row.softwares)
      ? (row.softwares as { name: string; version: string | null }[])
      : [];
    return {
      id: row.id,
      name: row.nome,
      headline: row.headline as string,
      areas: row.areas,
      areaOther: row.areaOther,
      city: row.city as string,
      state: row.state as string,
      bio: row.bio,
      segments: row.segments,
      segmentOther: row.segmentOther,
      softwares: softwares.map((software) => ({
        name: software.name,
        version: software.version ?? null,
      })),
      memberSince: row.createdAt,
    };
  }

  private toCompany(row: CompanyRow): PublicCompany {
    return {
      id: row.id,
      name: row.nomeFantasia ?? row.razaoSocial,
      sector: row.sector,
      areas: row.areas,
      areaOther: row.areaOther,
      city: row.city as string,
      state: row.state as string,
      description: row.description as string,
      services: row.services,
      memberSince: row.createdAt,
    };
  }
}
