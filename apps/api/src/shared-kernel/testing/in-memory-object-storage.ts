import { ObjectStorage, StoredObjectInput } from "../application/object-storage.port";

export class InMemoryObjectStorage implements ObjectStorage {
  readonly objects = new Map<string, StoredObjectInput>();
  failDeletes = false;

  async put(input: StoredObjectInput): Promise<void> {
    this.objects.set(input.key, input);
  }

  async delete(key: string): Promise<void> {
    if (this.failDeletes) throw new Error("falha simulada ao apagar");
    this.objects.delete(key);
  }

  publicUrl(key: string): string {
    return `https://fotos.exemplo/${key}`;
  }
}
