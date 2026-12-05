import { BrazilianState } from "../../../shared-kernel/domain/brazilian-state.vo";
import {
  InvalidProjectError,
  PROJECT_MAX_PHOTOS,
  Project,
  ProjectDetailsInput,
  ProjectPhotoLimitReachedError,
  ProjectPhotoNotFoundError,
  ProjectRemovedError,
} from "./project.entity";

const now = new Date("2026-12-01T12:00:00Z");
const owner = { role: "WORKER" as const, id: "worker-1" };

function details(overrides: Partial<ProjectDetailsInput> = {}): ProjectDetailsInput {
  return {
    title: "  Cobertura   metálica de ginásio ",
    description: "Treliças em perfil tubular com 32 m de vão livre, montagem em 20 dias.",
    area: "MONTAGEM",
    city: " Contagem ",
    state: BrazilianState.create("MG"),
    year: 2025,
    ...overrides,
  };
}

function photo(id: string) {
  return { id, largeKey: `${id}-lg`, smallKey: `${id}-sm`, width: 1600, height: 1200 };
}

describe("Project", () => {
  it("cria publicado, com título e cidade normalizados", () => {
    const project = Project.create(owner, details(), now);

    expect(project.status).toBe("PUBLISHED");
    expect(project.title).toBe("Cobertura metálica de ginásio");
    expect(project.city).toBe("Contagem");
    expect(project.isOwnedBy(owner)).toBe(true);
    expect(project.isOwnedBy({ role: "COMPANY", id: "worker-1" })).toBe(false);
  });

  it.each([
    ["título curto", { title: "ab" }],
    ["descrição curta", { description: "curta" }],
    ["cidade sem UF", { state: null }],
    ["ano no futuro distante", { year: 2030 }],
    ["ano antigo demais", { year: 1850 }],
  ])("rejeita %s", (_label, overrides) => {
    expect(() => Project.create(owner, details(overrides), now)).toThrow(
      InvalidProjectError,
    );
  });

  it("aceita o ano seguinte, para obra em andamento", () => {
    expect(Project.create(owner, details({ year: 2027 }), now).year).toBe(2027);
  });

  it(`limita a ${PROJECT_MAX_PHOTOS} fotos`, () => {
    const project = Project.create(owner, details(), now);
    for (let i = 0; i < PROJECT_MAX_PHOTOS; i += 1) project.addPhoto(photo(`f${i}`), now);

    expect(() => project.addPhoto(photo("extra"), now)).toThrow(
      ProjectPhotoLimitReachedError,
    );
  });

  it("remove foto e devolve as chaves para apagar do armazenamento", () => {
    const project = Project.create(owner, details(), now);
    project.addPhoto(photo("f1"), now);
    project.addPhoto(photo("f2"), now);

    expect(project.removePhoto("f1", now).largeKey).toBe("f1-lg");
    expect(project.photos.map((p) => p.id)).toEqual(["f2"]);
    expect(() => project.removePhoto("f1", now)).toThrow(ProjectPhotoNotFoundError);
  });

  it("retirado pela moderação guarda o motivo e não aceita mais alterações", () => {
    const project = Project.create(owner, details(), now);
    project.addPhoto(photo("f0"), now);
    expect(() => project.removeByModeration("  ", now)).toThrow(InvalidProjectError);

    project.removeByModeration("Foto de outra empresa", now);

    expect(project.status).toBe("REMOVED");
    expect(project.removalReason).toBe("Foto de outra empresa");
    expect(() => project.updateDetails(details(), now)).toThrow(ProjectRemovedError);
    expect(() => project.addPhoto(photo("f1"), now)).toThrow(ProjectRemovedError);
    expect(() => project.removePhoto("f0", now)).toThrow(ProjectRemovedError);
  });
});
