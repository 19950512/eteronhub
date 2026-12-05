import { Inject, Injectable } from "@nestjs/common";
import { ObjectStorage } from "../../../../shared-kernel/application/object-storage.port";
import { OBJECT_STORAGE } from "../../../../shared-kernel/tokens";
import { Project, ProjectOwner } from "../../domain/project.entity";
import { PROJECT_REPOSITORY } from "../../project.tokens";
import {
  loadOwnedProject,
  ProjectDetailsCommand,
  toProjectDetails,
} from "../project-commands";
import { deletePhotoFiles } from "../project-photo-cleanup";
import { OwnProjectView, ownProjectView } from "../project-views";
import { ProjectRepository } from "../ports/project-repository.port";

@Injectable()
export class ListOwnProjectsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(owner: ProjectOwner): Promise<OwnProjectView[]> {
    const projects = await this.repository.findByOwner(owner);
    return projects.map((project) => ownProjectView(project, this.storage));
  }
}

@Injectable()
export class CreateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(
    owner: ProjectOwner,
    command: ProjectDetailsCommand,
    now = new Date(),
  ): Promise<OwnProjectView> {
    const project = Project.create(owner, toProjectDetails(command), now);
    await this.repository.save(project);
    return ownProjectView(project, this.storage);
  }
}

@Injectable()
export class UpdateProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(
    owner: ProjectOwner,
    projectId: string,
    command: ProjectDetailsCommand,
    now = new Date(),
  ): Promise<OwnProjectView> {
    const project = await loadOwnedProject(this.repository, owner, projectId);
    project.updateDetails(toProjectDetails(command), now);
    await this.repository.save(project);
    return ownProjectView(project, this.storage);
  }
}

@Injectable()
export class DeleteProjectUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(owner: ProjectOwner, projectId: string): Promise<void> {
    const project = await loadOwnedProject(this.repository, owner, projectId);
    await this.repository.delete(project.id);
    await deletePhotoFiles(this.storage, project.photos);
  }
}

// why: projeto não é registro de guarda obrigatória — na exclusão de conta
// (LGPD art. 18, VI) saem todos, com as fotos.
@Injectable()
export class DeleteOwnerProjectsUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(owner: ProjectOwner): Promise<number> {
    const projects = await this.repository.findByOwner(owner);
    for (const project of projects) {
      await this.repository.delete(project.id);
      await deletePhotoFiles(this.storage, project.photos);
    }
    return projects.length;
  }
}
