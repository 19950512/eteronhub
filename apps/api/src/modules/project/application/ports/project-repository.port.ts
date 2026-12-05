import { Project, ProjectOwner } from "../../domain/project.entity";

export interface ProjectRepository {
  save(project: Project): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Project | null>;
  findByOwner(owner: ProjectOwner): Promise<Project[]>;
  findRecent(limit: number): Promise<Project[]>;
}
