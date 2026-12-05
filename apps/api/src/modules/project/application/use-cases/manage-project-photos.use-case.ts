import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { ObjectStorage } from "../../../../shared-kernel/application/object-storage.port";
import { OBJECT_STORAGE } from "../../../../shared-kernel/tokens";
import {
  PROJECT_MAX_PHOTOS,
  ProjectOwner,
  ProjectPhoto,
  ProjectPhotoLimitReachedError,
} from "../../domain/project.entity";
import { IMAGE_PROCESSOR, PROJECT_REPOSITORY } from "../../project.tokens";
import { loadOwnedProject } from "../project-commands";
import { deletePhotoFiles } from "../project-photo-cleanup";
import { OwnProjectView, ownProjectView } from "../project-views";
import { ImageProcessor } from "../ports/image-processor.port";
import { ProjectRepository } from "../ports/project-repository.port";

@Injectable()
export class AddProjectPhotoUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(IMAGE_PROCESSOR) private readonly images: ImageProcessor,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  // hazard: leitura-alteração-gravação da lista de fotos sem trava. Dois envios
  // simultâneos no mesmo projeto fazem um sobrescrever o outro (a foto perdida
  // vira objeto órfão no bucket). A tela envia uma foto por vez por isso.
  async execute(
    owner: ProjectOwner,
    projectId: string,
    file: Buffer,
    now = new Date(),
  ): Promise<OwnProjectView> {
    const project = await loadOwnedProject(this.repository, owner, projectId);
    // why: checa antes de reprocessar a imagem, que é a parte cara.
    if (project.photos.length >= PROJECT_MAX_PHOTOS) {
      throw new ProjectPhotoLimitReachedError(
        `Cada projeto pode ter no máximo ${PROJECT_MAX_PHOTOS} fotos`,
      );
    }

    const image = await this.images.process(file);
    const photoId = randomUUID();
    const base = `projects/${project.id}/${photoId}`;
    const photo: ProjectPhoto = {
      id: photoId,
      largeKey: `${base}-lg.${image.extension}`,
      smallKey: `${base}-sm.${image.extension}`,
      width: image.large.width,
      height: image.large.height,
    };
    project.addPhoto(photo, now);

    await this.storage.put({
      key: photo.largeKey,
      body: image.large.body,
      contentType: image.contentType,
    });
    await this.storage.put({
      key: photo.smallKey,
      body: image.small.body,
      contentType: image.contentType,
    });
    try {
      await this.repository.save(project);
    } catch (error) {
      await deletePhotoFiles(this.storage, [photo]);
      throw error;
    }
    return ownProjectView(project, this.storage);
  }
}

@Injectable()
export class RemoveProjectPhotoUseCase {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: ProjectRepository,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async execute(
    owner: ProjectOwner,
    projectId: string,
    photoId: string,
    now = new Date(),
  ): Promise<OwnProjectView> {
    const project = await loadOwnedProject(this.repository, owner, projectId);
    const removed = project.removePhoto(photoId, now);
    await this.repository.save(project);
    await deletePhotoFiles(this.storage, [removed]);
    return ownProjectView(project, this.storage);
  }
}
