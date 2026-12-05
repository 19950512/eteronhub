import { BrazilianState } from "../../../shared-kernel/domain/brazilian-state.vo";
import { parseValueChainArea } from "../../../shared-kernel/domain/value-chain-area";
import { Project, ProjectDetailsInput, ProjectOwner } from "../domain/project.entity";
import { ProjectNotFoundError } from "./errors";
import { ProjectRepository } from "./ports/project-repository.port";

export interface ProjectDetailsCommand {
  title: string;
  description: string;
  area: string;
  city?: string | null;
  state?: string | null;
  year?: number | null;
}

export function toProjectDetails(command: ProjectDetailsCommand): ProjectDetailsInput {
  return {
    title: command.title,
    description: command.description,
    area: parseValueChainArea(command.area),
    city: command.city ?? null,
    state: command.state?.trim() ? BrazilianState.create(command.state) : null,
    year: command.year ?? null,
  };
}

// invariant: projeto de outro dono responde "não encontrado", igual a um id
// inexistente — não confirma que o id existe.
export async function loadOwnedProject(
  repository: ProjectRepository,
  owner: ProjectOwner,
  projectId: string,
): Promise<Project> {
  const project = await repository.findById(projectId);
  if (!project || !project.isOwnedBy(owner)) {
    throw new ProjectNotFoundError("Projeto não encontrado");
  }
  return project;
}
