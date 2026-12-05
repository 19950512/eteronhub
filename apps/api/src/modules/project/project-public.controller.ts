import { Controller, Get, Param, Query } from "@nestjs/common";
import { Page } from "../../shared-kernel/application/page";
import {
  PublicProjectDetailView,
  PublicProjectSummaryView,
} from "./application/project-views";
import {
  GetPublicProjectUseCase,
  ListPublicProjectsUseCase,
} from "./application/use-cases/public-projects.use-case";
import { ListPublicProjectsQueryDto } from "./dto/project.dto";

@Controller("projects")
export class ProjectPublicController {
  constructor(
    private readonly listPublicProjectsUseCase: ListPublicProjectsUseCase,
    private readonly getPublicProjectUseCase: GetPublicProjectUseCase,
  ) {}

  @Get()
  async list(
    @Query() query: ListPublicProjectsQueryDto,
  ): Promise<Page<PublicProjectSummaryView>> {
    return this.listPublicProjectsUseCase.execute({ ...query, search: query.q });
  }

  @Get(":id")
  async detail(@Param("id") id: string): Promise<PublicProjectDetailView> {
    return this.getPublicProjectUseCase.execute(id);
  }
}
