import { UnavailableError } from "../../domain/domain-error";
import { ObjectStorage } from "../../application/object-storage.port";

export class ObjectStorageNotConfiguredError extends UnavailableError {}

// why: produção sem as chaves do R2 continua subindo — só o envio de fotos
// fica indisponível, em vez de derrubar a API inteira por falta de config.
export class UnavailableObjectStorage implements ObjectStorage {
  async put(): Promise<void> {
    throw new ObjectStorageNotConfiguredError(
      "O envio de fotos ainda não está disponível. Tente novamente mais tarde.",
    );
  }

  async delete(): Promise<void> {
    throw new ObjectStorageNotConfiguredError(
      "O armazenamento de fotos não está configurado",
    );
  }

  publicUrl(key: string): string {
    return `/${key}`;
  }
}
