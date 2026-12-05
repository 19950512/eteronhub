import { Logger } from "@nestjs/common";
import { ObjectStorageConfig } from "../../../infra/config/env";
import { ObjectStorage } from "../../application/object-storage.port";
import { LocalDiskObjectStorage } from "./local-disk-object-storage";
import { S3ObjectStorage } from "./s3-object-storage";
import { UnavailableObjectStorage } from "./unavailable-object-storage";

export function createObjectStorage(config: ObjectStorageConfig): ObjectStorage {
  const logger = new Logger("ObjectStorage");
  switch (config.kind) {
    case "s3":
      logger.log(`Fotos no bucket ${config.bucket}`);
      return new S3ObjectStorage(config);
    case "local":
      logger.warn(`Fotos em disco local (${config.root}) — só para desenvolvimento`);
      return new LocalDiskObjectStorage(config.root, config.publicBaseUrl);
    case "unavailable":
      logger.warn("Armazenamento de fotos não configurado: envio de fotos desativado");
      return new UnavailableObjectStorage();
  }
}
