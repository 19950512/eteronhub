import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../../../infra/prisma/prisma.service";
import { escapeLikePattern, Page } from "../../../../shared-kernel/application/page";
import { ValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";
import {
  ProjectCatalogReader,
  PublicProjectFilter,
  PublicProjectRecord,
} from "../../application/ports/project-catalog-reader.port";
import { ProjectOwnerRole } from "../../domain/project.entity";
import { photosFromJson } from "./project-photos-json";

interface CatalogRow {
  id: string;
  title: string;
  description: string;
  area: ValueChainArea;
  city: string | null;
  state: string | null;
  year: number | null;
  photos: unknown;
  createdAt: Date;
  ownerRole: ProjectOwnerRole;
  ownerId: string;
  ownerName: string;
}

// why: o dono pode ser Worker ou Company e só aparece se o perfil dele for
// público — uma consulta com LEFT JOIN nas duas tabelas resolve isso no banco,
// com paginação correta, sem carregar todos os donos na memória.
const CATALOG_FROM = Prisma.sql`
  FROM "Project" p
  LEFT JOIN "Worker" w
    ON p."ownerRole" = 'WORKER' AND w.id = p."ownerId"
   AND w.status = 'ACTIVE' AND w."publicProfile" = true
  LEFT JOIN "Company" c
    ON p."ownerRole" = 'COMPANY' AND c.id = p."ownerId"
   AND c.status = 'ACTIVE' AND c."publicProfile" = true
  WHERE p.status = 'PUBLISHED' AND (w.id IS NOT NULL OR c.id IS NOT NULL)`;

const CATALOG_COLUMNS = Prisma.sql`
  p.id, p.title, p.description, p.area, p.city, p.state, p.year, p.photos,
  p."createdAt", p."ownerRole", p."ownerId",
  COALESCE(w.nome, c."nomeFantasia", c."razaoSocial") AS "ownerName"`;

@Injectable()
export class PrismaProjectCatalogReader implements ProjectCatalogReader {
  constructor(private readonly prisma: PrismaService) {}

  async findPublished(filter: PublicProjectFilter): Promise<Page<PublicProjectRecord>> {
    const conditions = this.conditions(filter);
    const offset = (filter.page - 1) * filter.pageSize;
    const [countRows, rows] = await Promise.all([
      this.prisma.$queryRaw<{ total: bigint }[]>`
        SELECT COUNT(*) AS total ${CATALOG_FROM} ${conditions}`,
      this.prisma.$queryRaw<CatalogRow[]>`
        SELECT ${CATALOG_COLUMNS} ${CATALOG_FROM} ${conditions}
        ORDER BY p."createdAt" DESC, p.id
        LIMIT ${filter.pageSize} OFFSET ${offset}`,
    ]);
    return {
      items: rows.map((row) => this.toRecord(row)),
      total: Number(countRows[0]?.total ?? 0),
      page: filter.page,
      pageSize: filter.pageSize,
    };
  }

  async findPublishedById(id: string): Promise<PublicProjectRecord | null> {
    const rows = await this.prisma.$queryRaw<CatalogRow[]>`
      SELECT ${CATALOG_COLUMNS} ${CATALOG_FROM} AND p.id = ${id}`;
    return rows[0] ? this.toRecord(rows[0]) : null;
  }

  private conditions(filter: PublicProjectFilter): Prisma.Sql {
    const parts: Prisma.Sql[] = [];
    if (filter.area) {
      parts.push(Prisma.sql`p.area = CAST(${filter.area} AS "ValueChainArea")`);
    }
    if (filter.state) {
      parts.push(Prisma.sql`p.state = ${filter.state}`);
    }
    if (filter.owner) {
      parts.push(
        Prisma.sql`p."ownerRole" = CAST(${filter.owner.role} AS "ProjectOwnerRole") AND p."ownerId" = ${filter.owner.id}`,
      );
    }
    if (filter.search) {
      const pattern = `%${escapeLikePattern(filter.search)}%`;
      parts.push(
        Prisma.sql`(p.title ILIKE ${pattern} OR p.description ILIKE ${pattern} OR p.city ILIKE ${pattern})`,
      );
    }
    return parts.length === 0
      ? Prisma.empty
      : Prisma.sql`AND ${Prisma.join(parts, " AND ")}`;
  }

  private toRecord(row: CatalogRow): PublicProjectRecord {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      area: row.area,
      city: row.city,
      state: row.state,
      year: row.year,
      photos: photosFromJson(row.photos),
      owner: { role: row.ownerRole, id: row.ownerId, name: row.ownerName },
      createdAt: row.createdAt,
    };
  }
}
