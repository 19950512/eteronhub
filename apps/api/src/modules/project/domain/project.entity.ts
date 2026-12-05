import { randomUUID } from "node:crypto";
import { BrazilianState } from "../../../shared-kernel/domain/brazilian-state.vo";
import {
  ConflictError,
  ValidationError,
} from "../../../shared-kernel/domain/domain-error";
import { ValueChainArea } from "../../../shared-kernel/domain/value-chain-area";

export type ProjectOwnerRole = "WORKER" | "COMPANY";
export type ProjectStatus = "PUBLISHED" | "REMOVED";

export class InvalidProjectError extends ValidationError {}
export class ProjectPhotoLimitReachedError extends ConflictError {}
export class ProjectRemovedError extends ConflictError {}
export class ProjectPhotoNotFoundError extends ValidationError {}

export const PROJECT_MAX_PHOTOS = 8;
const TITLE_MIN_LENGTH = 3;
const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MIN_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 3000;
const CITY_MAX_LENGTH = 100;
const MIN_YEAR = 1900;
const REMOVAL_REASON_MIN_LENGTH = 3;
const REMOVAL_REASON_MAX_LENGTH = 500;

export interface ProjectOwner {
  role: ProjectOwnerRole;
  id: string;
}

export interface ProjectPhoto {
  id: string;
  largeKey: string;
  smallKey: string;
  width: number;
  height: number;
}

export interface ProjectDetailsInput {
  title: string;
  description: string;
  area: ValueChainArea;
  city: string | null;
  state: BrazilianState | null;
  year: number | null;
}

export interface ProjectProps {
  id: string;
  owner: ProjectOwner;
  title: string;
  description: string;
  area: ValueChainArea;
  city: string | null;
  state: BrazilianState | null;
  year: number | null;
  photos: ProjectPhoto[];
  status: ProjectStatus;
  removalReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

function collapse(value: string | null | undefined): string | null {
  return value?.trim().replace(/\s+/g, " ") || null;
}

function validDetails(input: ProjectDetailsInput, now: Date): ProjectDetailsInput {
  const title = collapse(input.title) ?? "";
  if (title.length < TITLE_MIN_LENGTH || title.length > TITLE_MAX_LENGTH) {
    throw new InvalidProjectError(
      `Título deve ter entre ${TITLE_MIN_LENGTH} e ${TITLE_MAX_LENGTH} caracteres`,
    );
  }

  const description = input.description?.trim() ?? "";
  if (
    description.length < DESCRIPTION_MIN_LENGTH ||
    description.length > DESCRIPTION_MAX_LENGTH
  ) {
    throw new InvalidProjectError(
      `Descrição deve ter entre ${DESCRIPTION_MIN_LENGTH} e ${DESCRIPTION_MAX_LENGTH} caracteres`,
    );
  }

  const city = collapse(input.city);
  if (city && city.length > CITY_MAX_LENGTH) {
    throw new InvalidProjectError(
      `Cidade deve ter no máximo ${CITY_MAX_LENGTH} caracteres`,
    );
  }
  if (Boolean(city) !== Boolean(input.state)) {
    throw new InvalidProjectError("Informe a cidade e a UF juntas");
  }

  // why: aceita o ano seguinte para obra contratada que ainda vai terminar.
  const maxYear = now.getUTCFullYear() + 1;
  if (
    input.year !== null &&
    (!Number.isInteger(input.year) || input.year < MIN_YEAR || input.year > maxYear)
  ) {
    throw new InvalidProjectError(`Ano deve estar entre ${MIN_YEAR} e ${maxYear}`);
  }

  return {
    title,
    description,
    area: input.area,
    city,
    state: input.state,
    year: input.year,
  };
}

export class Project {
  private constructor(private readonly props: ProjectProps) {}

  static create(owner: ProjectOwner, details: ProjectDetailsInput, now: Date): Project {
    return new Project({
      id: randomUUID(),
      owner,
      ...validDetails(details, now),
      photos: [],
      status: "PUBLISHED",
      removalReason: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  static restore(props: ProjectProps): Project {
    return new Project(props);
  }

  isOwnedBy(owner: ProjectOwner): boolean {
    return this.props.owner.role === owner.role && this.props.owner.id === owner.id;
  }

  updateDetails(details: ProjectDetailsInput, now: Date): void {
    this.ensurePublished();
    Object.assign(this.props, validDetails(details, now));
    this.props.updatedAt = now;
  }

  addPhoto(photo: ProjectPhoto, now: Date): void {
    this.ensurePublished();
    if (this.props.photos.length >= PROJECT_MAX_PHOTOS) {
      throw new ProjectPhotoLimitReachedError(
        `Cada projeto pode ter no máximo ${PROJECT_MAX_PHOTOS} fotos`,
      );
    }
    this.props.photos.push(photo);
    this.props.updatedAt = now;
  }

  removePhoto(photoId: string, now: Date): ProjectPhoto {
    this.ensurePublished();
    const index = this.props.photos.findIndex((photo) => photo.id === photoId);
    if (index === -1) {
      throw new ProjectPhotoNotFoundError("Foto não encontrada neste projeto");
    }
    const [photo] = this.props.photos.splice(index, 1);
    this.props.updatedAt = now;
    return photo;
  }

  // invariant: retirado pela moderação sai da vitrine mas continua visível ao
  // dono, com o motivo, e não aceita mais alterações.
  removeByModeration(reason: string, now: Date): void {
    this.ensurePublished();
    const trimmed = reason?.trim() ?? "";
    if (
      trimmed.length < REMOVAL_REASON_MIN_LENGTH ||
      trimmed.length > REMOVAL_REASON_MAX_LENGTH
    ) {
      throw new InvalidProjectError(
        `Motivo deve ter entre ${REMOVAL_REASON_MIN_LENGTH} e ${REMOVAL_REASON_MAX_LENGTH} caracteres`,
      );
    }
    this.props.status = "REMOVED";
    this.props.removalReason = trimmed;
    this.props.updatedAt = now;
  }

  private ensurePublished(): void {
    if (this.props.status === "REMOVED") {
      throw new ProjectRemovedError(
        "Este projeto foi retirado pela moderação e não pode ser alterado",
      );
    }
  }

  get id(): string {
    return this.props.id;
  }

  get owner(): ProjectOwner {
    return { ...this.props.owner };
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string {
    return this.props.description;
  }

  get area(): ValueChainArea {
    return this.props.area;
  }

  get city(): string | null {
    return this.props.city;
  }

  get state(): BrazilianState | null {
    return this.props.state;
  }

  get year(): number | null {
    return this.props.year;
  }

  get photos(): readonly ProjectPhoto[] {
    return this.props.photos;
  }

  get status(): ProjectStatus {
    return this.props.status;
  }

  get removalReason(): string | null {
    return this.props.removalReason;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
