import { InMemoryObjectStorage } from "../../../../shared-kernel/testing/in-memory-object-storage";
import { Project, ProjectPhotoLimitReachedError } from "../../domain/project.entity";
import { InMemoryProjectRepository } from "../../testing/in-memory-project.repository";
import { ProjectNotFoundError } from "../errors";
import { ImageProcessor, ProcessedImage } from "../ports/image-processor.port";
import { DeleteProjectUseCase } from "./manage-own-projects.use-case";
import {
  AddProjectPhotoUseCase,
  RemoveProjectPhotoUseCase,
} from "./manage-project-photos.use-case";

class FakeImageProcessor implements ImageProcessor {
  calls = 0;
  async process(): Promise<ProcessedImage> {
    this.calls += 1;
    return {
      contentType: "image/webp",
      extension: "webp",
      large: { body: Buffer.from("grande"), width: 1600, height: 1067 },
      small: { body: Buffer.from("pequena"), width: 640, height: 427 },
    };
  }
}

const now = new Date("2026-12-01T12:00:00Z");
const owner = { role: "COMPANY" as const, id: "company-1" };

async function setup() {
  const repository = new InMemoryProjectRepository();
  const storage = new InMemoryObjectStorage();
  const images = new FakeImageProcessor();
  const project = Project.create(
    owner,
    {
      title: "Ponte rolante de 20 t",
      description: "Fabricação e montagem de viga caixão para ponte rolante industrial.",
      area: "FABRICACAO",
      city: null,
      state: null,
      year: null,
    },
    now,
  );
  await repository.save(project);
  repository.saves = 0;
  return {
    repository,
    storage,
    images,
    project,
    add: new AddProjectPhotoUseCase(repository, images, storage),
    remove: new RemoveProjectPhotoUseCase(repository, storage),
    deleteProject: new DeleteProjectUseCase(repository, storage),
  };
}

describe("fotos de projeto", () => {
  it("grava as duas versões com chaves geradas pelo servidor e devolve as URLs", async () => {
    const { add, project, storage, repository } = await setup();

    const view = await add.execute(owner, project.id, Buffer.from("jpeg"), now);

    expect(view.photos).toHaveLength(1);
    const [photo] = view.photos;
    expect(photo.url).toMatch(
      new RegExp(`^https://fotos\\.exemplo/projects/${project.id}/[0-9a-f-]+-lg\\.webp$`),
    );
    expect(photo.thumbnailUrl).toMatch(/-sm\.webp$/);
    expect(photo).toMatchObject({ width: 1600, height: 1067 });
    expect(storage.objects.size).toBe(2);
    expect(repository.saves).toBe(1);
  });

  it("não deixa outro dono enviar foto — responde como projeto inexistente", async () => {
    const { add, project, storage, images } = await setup();

    await expect(
      add.execute({ role: "WORKER", id: "company-1" }, project.id, Buffer.from("x"), now),
    ).rejects.toThrow(ProjectNotFoundError);
    expect(images.calls).toBe(0);
    expect(storage.objects.size).toBe(0);
  });

  it("recusa a nona foto antes de reprocessar a imagem", async () => {
    const { add, project, images } = await setup();
    for (let i = 0; i < 8; i += 1)
      await add.execute(owner, project.id, Buffer.from("x"), now);
    images.calls = 0;

    await expect(add.execute(owner, project.id, Buffer.from("x"), now)).rejects.toThrow(
      ProjectPhotoLimitReachedError,
    );
    expect(images.calls).toBe(0);
  });

  it("apaga os arquivos enviados se gravar o projeto falhar", async () => {
    const { add, project, storage, repository } = await setup();
    repository.save = async () => {
      throw new Error("banco fora do ar");
    };

    await expect(add.execute(owner, project.id, Buffer.from("x"), now)).rejects.toThrow(
      "banco fora do ar",
    );
    expect(storage.objects.size).toBe(0);
  });

  it("remover a foto apaga as duas versões do armazenamento", async () => {
    const { add, remove, project, storage } = await setup();
    const view = await add.execute(owner, project.id, Buffer.from("x"), now);

    const after = await remove.execute(owner, project.id, view.photos[0].id, now);

    expect(after.photos).toHaveLength(0);
    expect(storage.objects.size).toBe(0);
  });

  it("excluir o projeto apaga o registro mesmo se o armazenamento falhar", async () => {
    const { add, deleteProject, project, storage, repository } = await setup();
    await add.execute(owner, project.id, Buffer.from("x"), now);
    storage.failDeletes = true;

    await deleteProject.execute(owner, project.id);

    expect(repository.projects.size).toBe(0);
  });
});
