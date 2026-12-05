import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { Throttle } from "@nestjs/throttler";
import { CurrentUser } from "../../auth/current-user.decorator";
import { JwtAuthGuard } from "../../auth/jwt-auth.guard";
import { Roles } from "../../auth/roles.decorator";
import { RolesGuard } from "../../auth/roles.guard";
import { UPLOAD_THROTTLE } from "../../infra/http/rate-limits";
import { AuthTokenPayload } from "../../shared-kernel/application/auth-token-service.port";
import { OwnProjectView } from "./application/project-views";
import {
  AddProjectPhotoUseCase,
  RemoveProjectPhotoUseCase,
} from "./application/use-cases/manage-project-photos.use-case";
import {
  CreateProjectUseCase,
  DeleteProjectUseCase,
  ListOwnProjectsUseCase,
  UpdateProjectUseCase,
} from "./application/use-cases/manage-own-projects.use-case";
import { ProjectOwner } from "./domain/project.entity";
import { ProjectDetailsDto } from "./dto/project.dto";

// why: limite de bytes no próprio multer, antes de o arquivo ir inteiro para a
// memória — o sharp ainda limita as dimensões depois.
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

interface UploadedPhotoFile {
  buffer: Buffer;
}

function ownerOf(user: AuthTokenPayload): ProjectOwner {
  return { role: user.role === "COMPANY" ? "COMPANY" : "WORKER", id: user.subject };
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("WORKER", "COMPANY")
@Controller("me/projects")
export class ProjectOwnerController {
  constructor(
    private readonly listOwnProjectsUseCase: ListOwnProjectsUseCase,
    private readonly createProjectUseCase: CreateProjectUseCase,
    private readonly updateProjectUseCase: UpdateProjectUseCase,
    private readonly deleteProjectUseCase: DeleteProjectUseCase,
    private readonly addProjectPhotoUseCase: AddProjectPhotoUseCase,
    private readonly removeProjectPhotoUseCase: RemoveProjectPhotoUseCase,
  ) {}

  @Get()
  async list(@CurrentUser() user: AuthTokenPayload): Promise<OwnProjectView[]> {
    return this.listOwnProjectsUseCase.execute(ownerOf(user));
  }

  @Post()
  async create(
    @CurrentUser() user: AuthTokenPayload,
    @Body() dto: ProjectDetailsDto,
  ): Promise<OwnProjectView> {
    return this.createProjectUseCase.execute(ownerOf(user), dto);
  }

  @Put(":id")
  async update(
    @CurrentUser() user: AuthTokenPayload,
    @Param("id") id: string,
    @Body() dto: ProjectDetailsDto,
  ): Promise<OwnProjectView> {
    return this.updateProjectUseCase.execute(ownerOf(user), id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: AuthTokenPayload,
    @Param("id") id: string,
  ): Promise<void> {
    await this.deleteProjectUseCase.execute(ownerOf(user), id);
  }

  @Throttle(UPLOAD_THROTTLE)
  @Post(":id/photos")
  @UseInterceptors(
    FileInterceptor("photo", { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }),
  )
  async addPhoto(
    @CurrentUser() user: AuthTokenPayload,
    @Param("id") id: string,
    @UploadedFile() file?: UploadedPhotoFile,
  ): Promise<OwnProjectView> {
    if (!file) {
      throw new BadRequestException("Envie a foto no campo 'photo'");
    }
    return this.addProjectPhotoUseCase.execute(ownerOf(user), id, file.buffer);
  }

  @Delete(":id/photos/:photoId")
  async removePhoto(
    @CurrentUser() user: AuthTokenPayload,
    @Param("id") id: string,
    @Param("photoId") photoId: string,
  ): Promise<OwnProjectView> {
    return this.removeProjectPhotoUseCase.execute(ownerOf(user), id, photoId);
  }
}
