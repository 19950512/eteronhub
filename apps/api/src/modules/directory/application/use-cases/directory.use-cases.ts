import { Inject, Injectable } from "@nestjs/common";
import {
  DEFAULT_PAGE_SIZE,
  normalizePage,
  Page,
} from "../../../../shared-kernel/application/page";
import { BrazilianState } from "../../../../shared-kernel/domain/brazilian-state.vo";
import { parseValueChainArea } from "../../../../shared-kernel/domain/value-chain-area";
import { DIRECTORY_READER } from "../../directory.tokens";
import { PublicProfileNotFoundError } from "../errors";
import {
  DirectoryFilter,
  DirectoryReader,
  PublicCompany,
  PublicProfessional,
} from "../ports/directory-reader.port";

export interface DirectoryQuery {
  area?: string;
  state?: string;
  search?: string;
  page?: number;
}

function toFilter(query: DirectoryQuery): DirectoryFilter {
  return {
    area: query.area ? parseValueChainArea(query.area) : undefined,
    state: query.state ? BrazilianState.create(query.state).value : undefined,
    search: query.search?.trim() || undefined,
    page: normalizePage(query.page),
    pageSize: DEFAULT_PAGE_SIZE,
  };
}

@Injectable()
export class ListProfessionalsUseCase {
  constructor(@Inject(DIRECTORY_READER) private readonly reader: DirectoryReader) {}

  execute(query: DirectoryQuery): Promise<Page<PublicProfessional>> {
    return this.reader.findProfessionals(toFilter(query));
  }
}

@Injectable()
export class GetProfessionalUseCase {
  constructor(@Inject(DIRECTORY_READER) private readonly reader: DirectoryReader) {}

  async execute(id: string): Promise<PublicProfessional> {
    const professional = await this.reader.findProfessional(id);
    if (!professional) {
      throw new PublicProfileNotFoundError("Perfil não encontrado");
    }
    return professional;
  }
}

@Injectable()
export class ListCompaniesUseCase {
  constructor(@Inject(DIRECTORY_READER) private readonly reader: DirectoryReader) {}

  execute(query: DirectoryQuery): Promise<Page<PublicCompany>> {
    return this.reader.findCompanies(toFilter(query));
  }
}

@Injectable()
export class GetCompanyUseCase {
  constructor(@Inject(DIRECTORY_READER) private readonly reader: DirectoryReader) {}

  async execute(id: string): Promise<PublicCompany> {
    const company = await this.reader.findCompany(id);
    if (!company) {
      throw new PublicProfileNotFoundError("Perfil não encontrado");
    }
    return company;
  }
}
