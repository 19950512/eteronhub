import { Page } from "../../../../shared-kernel/application/page";
import { ValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";
import { ProjectOwnerRole, ProjectPhoto } from "../../domain/project.entity";

export interface PublicProjectFilter {
  area?: ValueChainArea;
  state?: string;
  search?: string;
  owner?: { role: ProjectOwnerRole; id: string };
  page: number;
  pageSize: number;
}

export interface PublicProjectOwnerRecord {
  role: ProjectOwnerRole;
  id: string;
  name: string;
}

export interface PublicProjectRecord {
  id: string;
  title: string;
  description: string;
  area: ValueChainArea;
  city: string | null;
  state: string | null;
  year: number | null;
  photos: ProjectPhoto[];
  owner: PublicProjectOwnerRecord;
  createdAt: Date;
}

// invariant: só devolve projeto PUBLISHED cujo dono está ACTIVE e com perfil
// público ligado — desligar o perfil tira os projetos da vitrine na hora.
export interface ProjectCatalogReader {
  findPublished(filter: PublicProjectFilter): Promise<Page<PublicProjectRecord>>;
  findPublishedById(id: string): Promise<PublicProjectRecord | null>;
}
