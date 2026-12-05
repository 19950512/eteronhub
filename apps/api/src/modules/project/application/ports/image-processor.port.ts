import { ValidationError } from "../../../../shared-kernel/domain/domain-error";

export class InvalidImageError extends ValidationError {}

export interface ProcessedImageVariant {
  body: Buffer;
  width: number;
  height: number;
}

export interface ProcessedImage {
  contentType: string;
  extension: string;
  large: ProcessedImageVariant;
  small: ProcessedImageVariant;
}

// invariant: a saída nunca carrega metadados do arquivo enviado (EXIF com GPS,
// câmera, data) e arquivo que não é imagem aceita lança InvalidImageError.
export interface ImageProcessor {
  process(input: Buffer): Promise<ProcessedImage>;
}
