import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { ObjectStorage, StoredObjectInput } from "../../application/object-storage.port";

export const LOCAL_UPLOADS_ROUTE = "/uploads";

// hazard: serve para uma réplica só. Cada container enxerga o próprio disco, então
// com duas réplicas parte das fotos responderia 404 — aí é hora do R2/S3. Em
// produção a pasta precisa ser um volume persistente (deploy/vps/docker-compose.yml).
export class LocalDiskObjectStorage implements ObjectStorage {
  private readonly root: string;

  constructor(
    root: string,
    private readonly publicBaseUrl: string,
  ) {
    this.root = resolve(root);
  }

  async put(input: StoredObjectInput): Promise<void> {
    const path = this.pathFor(input.key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, input.body);
  }

  async delete(key: string): Promise<void> {
    await rm(this.pathFor(key), { force: true });
  }

  publicUrl(key: string): string {
    return `${this.publicBaseUrl}${LOCAL_UPLOADS_ROUTE}/${key}`;
  }

  get rootDirectory(): string {
    return this.root;
  }

  private pathFor(key: string): string {
    const path = resolve(join(this.root, key));
    // invariant: as chaves são geradas pela aplicação, mas um erro futuro que
    // deixasse "../" passar escreveria fora da pasta de uploads.
    if (!path.startsWith(this.root + sep)) {
      throw new Error(`Chave de arquivo inválida: ${key}`);
    }
    return path;
  }
}
