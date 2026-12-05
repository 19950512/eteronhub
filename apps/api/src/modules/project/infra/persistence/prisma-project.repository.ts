import { Injectable } from "@nestjs/common";
import type { Project as ProjectRecord } from "@prisma/client";
import { PrismaService } from "../../../../infra/prisma/prisma.service";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { ProjectRepository } from "../../application/ports/project-repository.port";
import { Project, ProjectOwner } from "../../domain/project.entity";
import { photosFromJson, photosToJson } from "./project-photos-json";

@Injectable()
export class PrismaProjectRepository implements ProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(project: Project): Promise<void> {
    const data = {
      title: project.title,
      description: project.description,
      area: project.area,
      city: project.city,
      state: project.state?.value ?? null,
      year: project.year,
      photos: photosToJson(project.photos),
      status: project.status,
      removalReason: project.removalReason,
      updatedAt: project.updatedAt,
    };
    await this.prisma.project.upsert({
      where: { id: project.id },
      create: {
        id: project.id,
        ownerRole: project.owner.role,
        ownerId: project.owner.id,
        ...data,
        createdAt: project.createdAt,
      },
      update: data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.deleteMany({ where: { id } });
  }

  async findById(id: string): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByOwner(owner: ProjectOwner): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      where: { ownerRole: owner.role, ownerId: owner.id },
      orderBy: { createdAt: "desc" },
    });
    return records.map((record) => this.toDomain(record));
  }

  async findRecent(limit: number): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return records.map((record) => this.toDomain(record));
  }

  private toDomain(record: ProjectRecord): Project {
    return Project.restore({
      id: record.id,
      owner: { role: record.ownerRole, id: record.ownerId },
      title: record.title,
      description: record.description,
      area: record.area,
      city: record.city,
      state: record.state ? BrazilianState.create(record.state) : null,
      year: record.year,
      photos: photosFromJson(record.photos),
      status: record.status,
      removalReason: record.removalReason,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
