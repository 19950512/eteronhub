import { ProjectRepository } from "../application/ports/project-repository.port";
import { Project, ProjectOwner } from "../domain/project.entity";

export class InMemoryProjectRepository implements ProjectRepository {
  readonly projects = new Map<string, Project>();
  saves = 0;

  async save(project: Project): Promise<void> {
    this.projects.set(project.id, project);
    this.saves += 1;
  }

  async delete(id: string): Promise<void> {
    this.projects.delete(id);
  }

  async findById(id: string): Promise<Project | null> {
    return this.projects.get(id) ?? null;
  }

  async findByOwner(owner: ProjectOwner): Promise<Project[]> {
    return [...this.projects.values()].filter((project) => project.isOwnedBy(owner));
  }

  async findRecent(limit: number): Promise<Project[]> {
    return [...this.projects.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
}
