export interface StoredObjectInput {
  key: string;
  body: Buffer;
  contentType: string;
}

// invariant: as chaves são geradas pela aplicação — nunca vêm do cliente — e o
// conteúdo já chega reprocessado, sem metadados.
export interface ObjectStorage {
  put(input: StoredObjectInput): Promise<void>;
  delete(key: string): Promise<void>;
  publicUrl(key: string): string;
}
