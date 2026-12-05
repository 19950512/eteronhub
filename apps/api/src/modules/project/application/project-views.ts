import { Page } from "../../../shared-kernel/application/page";
import { ObjectStorage } from "../../../shared-kernel/application/object-storage.port";
import { ValueChainArea } from "../../../shared-kernel/domain/value-chain-area";
import {
  Project,
  ProjectOwnerRole,
  ProjectPhoto,
  ProjectStatus,
} from "../domain/project.entity";
import { PublicProjectRecord } from "./ports/project-catalog-reader.port";

export interface ProjectPhotoView {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
}

export interface OwnProjectView {
  id: string;
  title: string;
  description: string;
  area: ValueChainArea;
  city: string | null;
  state: string | null;
  year: number | null;
  photos: ProjectPhotoView[];
  status: ProjectStatus;
  removalReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ModerationProjectView extends OwnProjectView {
  owner: { role: ProjectOwnerRole; id: string };
}

export interface PublicProjectSummaryView {
  id: string;
  title: string;
  area: ValueChainArea;
  city: string | null;
  state: string | null;
  year: number | null;
  cover: ProjectPhotoView | null;
  owner: { role: ProjectOwnerRole; id: string; name: string };
  createdAt: Date;
}

export interface PublicProjectDetailView extends PublicProjectSummaryView {
  description: string;
  photos: ProjectPhotoView[];
}

export function photoView(photo: ProjectPhoto, storage: ObjectStorage): ProjectPhotoView {
  return {
    id: photo.id,
    url: storage.publicUrl(photo.largeKey),
    thumbnailUrl: storage.publicUrl(photo.smallKey),
    width: photo.width,
    height: photo.height,
  };
}

export function ownProjectView(project: Project, storage: ObjectStorage): OwnProjectView {
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    area: project.area,
    city: project.city,
    state: project.state?.value ?? null,
    year: project.year,
    photos: project.photos.map((photo) => photoView(photo, storage)),
    status: project.status,
    removalReason: project.removalReason,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

export function moderationProjectView(
  project: Project,
  storage: ObjectStorage,
): ModerationProjectView {
  return { ...ownProjectView(project, storage), owner: project.owner };
}

function publicSummary(
  record: PublicProjectRecord,
  storage: ObjectStorage,
): PublicProjectSummaryView {
  return {
    id: record.id,
    title: record.title,
    area: record.area,
    city: record.city,
    state: record.state,
    year: record.year,
    cover: record.photos[0] ? photoView(record.photos[0], storage) : null,
    owner: record.owner,
    createdAt: record.createdAt,
  };
}

export function publicSummaryPage(
  page: Page<PublicProjectRecord>,
  storage: ObjectStorage,
): Page<PublicProjectSummaryView> {
  return { ...page, items: page.items.map((item) => publicSummary(item, storage)) };
}

export function publicDetail(
  record: PublicProjectRecord,
  storage: ObjectStorage,
): PublicProjectDetailView {
  return {
    ...publicSummary(record, storage),
    description: record.description,
    photos: record.photos.map((photo) => photoView(photo, storage)),
  };
}
