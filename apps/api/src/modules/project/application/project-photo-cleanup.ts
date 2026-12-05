import { Logger } from "@nestjs/common";
import { ObjectStorage } from "../../../shared-kernel/application/object-storage.port";
import { ProjectPhoto } from "../domain/project.entity";

const logger = new Logger("ProjectPhotoCleanup");

// why: o registro no banco é a fonte da verdade. Se apagar o arquivo falhar,
// sobra um objeto órfão no bucket — inofensivo, já que nenhuma página aponta
// para ele — em vez de falhar a operação que o usuário pediu.
export async function deletePhotoFiles(
  storage: ObjectStorage,
  photos: readonly ProjectPhoto[],
): Promise<void> {
  for (const photo of photos) {
    for (const key of [photo.largeKey, photo.smallKey]) {
      try {
        await storage.delete(key);
      } catch (error) {
        logger.warn(`Não foi possível apagar ${key}: ${(error as Error).message}`);
      }
    }
  }
}
