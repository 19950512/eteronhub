import { Controller, Get, Param, Query } from "@nestjs/common";
import { Page } from "../../shared-kernel/application/page";
import {
  PublicCompany,
  PublicProfessional,
} from "./application/ports/directory-reader.port";
import {
  GetCompanyUseCase,
  GetProfessionalUseCase,
  ListCompaniesUseCase,
  ListProfessionalsUseCase,
} from "./application/use-cases/directory.use-cases";
import { DirectoryQueryDto } from "./dto/directory-query.dto";

@Controller("directory")
export class DirectoryController {
  constructor(
    private readonly listProfessionalsUseCase: ListProfessionalsUseCase,
    private readonly getProfessionalUseCase: GetProfessionalUseCase,
    private readonly listCompaniesUseCase: ListCompaniesUseCase,
    private readonly getCompanyUseCase: GetCompanyUseCase,
  ) {}

  @Get("professionals")
  listProfessionals(
    @Query() query: DirectoryQueryDto,
  ): Promise<Page<PublicProfessional>> {
    return this.listProfessionalsUseCase.execute({ ...query, search: query.q });
  }

  @Get("professionals/:id")
  getProfessional(@Param("id") id: string): Promise<PublicProfessional> {
    return this.getProfessionalUseCase.execute(id);
  }

  @Get("companies")
  listCompanies(@Query() query: DirectoryQueryDto): Promise<Page<PublicCompany>> {
    return this.listCompaniesUseCase.execute({ ...query, search: query.q });
  }

  @Get("companies/:id")
  getCompany(@Param("id") id: string): Promise<PublicCompany> {
    return this.getCompanyUseCase.execute(id);
  }
}
