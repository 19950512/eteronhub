import { Inject, Injectable } from "@nestjs/common";
import { ObjectStorage } from "../../../../shared-kernel/application/object-storage.port";
import {
  DEFAULT_PAGE_SIZE,
  normalizePage,
  Page,
} from "../../../../shared-kernel/application/page";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { parseValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";
import { OBJECT_STORAGE } from "../../../../shared-kernel/tokens";
import { ProjectOwnerRole } from "../../domain/project.entity";
import { PROJECT_CATALOG_READER } from "../../project.tokens";
import { ProjectNotFoundError } from "../errors";
import {
  publicDetail,
  PublicProjectDetailView,
  PublicProjectSummaryView,
  publicSummaryPage,
} from "../project-views";
import { ProjectCatalogReader } from "../ports/project-catalog-reader.port";

export interface ListPublicProjectsQuery {
  area?: string;
  state?: string;
  search?: string;
  ownerRole?: string;
  ownerId?: string;
  page?: number;
  pageSize?: number;
}

const MAX_PAGE_SIZE = 48;

function ownerRole(value: string | undefined): ProjectOwnerRole | null {
  return value === "WORKER" || value === "COMPANY" ? value : null;
}

@Injectable()
export class ListPublicProjectsUseCase {
  constructor(
    @Inject(PROJECT_CATALOG_READER) private readonly catalog: ProjectCatalogReader,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(query: ListPublicProjectsQuery): Promise<Page<PublicProjectSummaryView>> {
    const role = ownerRole(query.ownerRole);
    const page = await this.catalog.findPublished({
      area: query.area ? parseValueChainArea(query.area) : undefined,
      state: query.state ? BrazilianState.create(query.state).value : undefined,
      search: query.search?.trim() || undefined,
      owner: role && query.ownerId ? { role, id: query.ownerId } : undefined,
      page: normalizePage(query.page),
      // invariant: LIMIT negativo ou zero derruba a consulta no Postgres — o DTO
      // já recusa, e o caso de uso não confia só nele.
      pageSize: Math.min(Math.max(query.pageSize || DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE),
    });
    return publicSummaryPage(page, this.storage);
  }
}

@Injectable()
export class GetPublicProjectUseCase {
  constructor(
    @Inject(PROJECT_CATALOG_READER) private readonly catalog: ProjectCatalogReader,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(projectId: string): Promise<PublicProjectDetailView> {
    const record = await this.catalog.findPublishedById(projectId);
    if (!record) {
      throw new ProjectNotFoundError("Projeto não encontrado");
    }
    return publicDetail(record, this.storage);
  }
}
