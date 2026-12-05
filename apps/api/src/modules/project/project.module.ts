import { Module } from "@nestjs/common";
import {
  AddProjectPhotoUseCase,
  RemoveProjectPhotoUseCase,
} from "./application/use-cases/manage-project-photos.use-case";
import {
  CreateProjectUseCase,
  DeleteOwnerProjectsUseCase,
  DeleteProjectUseCase,
  ListOwnProjectsUseCase,
  UpdateProjectUseCase,
} from "./application/use-cases/manage-own-projects.use-case";
import {
  ListProjectsForModerationUseCase,
  RemoveProjectByModerationUseCase,
} from "./application/use-cases/moderate-projects.use-case";
import {
  GetPublicProjectUseCase,
  ListPublicProjectsUseCase,
} from "./application/use-cases/public-projects.use-case";
import { SharpImageProcessor } from "./infra/images/sharp-image-processor";
import { PrismaProjectCatalogReader } from "./infra/persistence/prisma-project-catalog.reader";
import { PrismaProjectRepository } from "./infra/persistence/prisma-project.repository";
import { ProjectAdminController } from "./project-admin.controller";
import { ProjectOwnerController } from "./project-owner.controller";
import { ProjectPublicController } from "./project-public.controller";
import {
  IMAGE_PROCESSOR,
  PROJECT_CATALOG_READER,
  PROJECT_REPOSITORY,
} from "./project.tokens";

@Module({
  controllers: [ProjectOwnerController, ProjectPublicController, ProjectAdminController],
  providers: [
    { provide: PROJECT_REPOSITORY, useClass: PrismaProjectRepository },
    { provide: PROJECT_CATALOG_READER, useClass: PrismaProjectCatalogReader },
    { provide: IMAGE_PROCESSOR, useClass: SharpImageProcessor },
    ListOwnProjectsUseCase,
    CreateProjectUseCase,
    UpdateProjectUseCase,
    DeleteProjectUseCase,
    DeleteOwnerProjectsUseCase,
    AddProjectPhotoUseCase,
    RemoveProjectPhotoUseCase,
    ListPublicProjectsUseCase,
    GetPublicProjectUseCase,
    ListProjectsForModerationUseCase,
    RemoveProjectByModerationUseCase,
  ],
  exports: [DeleteOwnerProjectsUseCase],
})
export class ProjectModule {}
