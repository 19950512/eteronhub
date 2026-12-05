import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../../auth/jwt-auth.guard";
import { Roles } from "../../auth/roles.decorator";
import { RolesGuard } from "../../auth/roles.guard";
import { ModerationProjectView } from "./application/project-views";
import {
  ListProjectsForModerationUseCase,
  RemoveProjectByModerationUseCase,
} from "./application/use-cases/moderate-projects.use-case";
import { RemoveProjectDto } from "./dto/project.dto";

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin/projects")
export class ProjectAdminController {
  constructor(
    private readonly listProjectsForModerationUseCase: ListProjectsForModerationUseCase,
    private readonly removeProjectByModerationUseCase: RemoveProjectByModerationUseCase,
  ) {}

  @Get()
  async list(): Promise<ModerationProjectView[]> {
    return this.listProjectsForModerationUseCase.execute();
  }

  @Post(":id/removal")
  async remove(
    @Param("id") id: string,
    @Body() dto: RemoveProjectDto,
  ): Promise<ModerationProjectView> {
    return this.removeProjectByModerationUseCase.execute(id, dto.reason);
  }
}
