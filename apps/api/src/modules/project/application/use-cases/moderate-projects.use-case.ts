import { Inject, Injectable } from "@nestjs/common";
import { ObjectStorage } from "../../../../shared-kernel/application/object-storage.port";
import { OBJECT_STORAGE } from "../../../../shared-kernel/tokens";
import { PROJECT_REPOSITORY } from "../../project.tokens";
import { ProjectNotFoundError } from "../errors";
import { ModerationProjectView, moderationProjectView } from "../project-views";
import { ProjectRepository } from "../ports/project-repository.port";

const MODERATION_LIST_LIMIT = 100;

// why: projetos entram no ar sem revisão prévia (diferente das vagas); a
// moderação acompanha os mais recentes e retira o que for impróprio.
@Injectable()
export class ListProjectsForModerationUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(): Promise<ModerationProjectView[]> {
    const projects = await this.repository.findRecent(MODERATION_LIST_LIMIT);
    return projects.map((project) => moderationProjectView(project, this.storage));
  }
}

@Injectable()
export class RemoveProjectByModerationUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(
    projectId: string,
    reason: string,
    now = new Date(),
  ): Promise<ModerationProjectView> {
    const project = await this.repository.findById(projectId);
    if (!project) {
      throw new ProjectNotFoundError("Projeto não encontrado");
    }
    project.removeByModeration(reason, now);
    await this.repository.save(project);
    return moderationProjectView(project, this.storage);
  }
}
