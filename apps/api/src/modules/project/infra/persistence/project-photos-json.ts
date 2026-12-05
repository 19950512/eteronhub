import type { Prisma } from "@prisma/client";
import { ProjectPhoto } from "../../domain/project.entity";

export function photosToJson(photos: readonly ProjectPhoto[]): Prisma.InputJsonArray {
  return photos.map((photo) => ({
    id: photo.id,
    largeKey: photo.largeKey,
    smallKey: photo.smallKey,
    width: photo.width,
    height: photo.height,
  }));
}

export function photosFromJson(value: Prisma.JsonValue | unknown): ProjectPhoto[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = item as unknown as ProjectPhoto;
    return {
      id: record.id,
      largeKey: record.largeKey,
      smallKey: record.smallKey,
      width: record.width,
      height: record.height,
    };
  });
}
