import { Injectable } from "@nestjs/common";
import sharp from "sharp";
import {
  ImageProcessor,
  InvalidImageError,
  ProcessedImage,
  ProcessedImageVariant,
} from "../../application/ports/image-processor.port";

const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp", "avif"]);
const MIN_WIDTH = 400;
const MIN_HEIGHT = 300;
const LARGE_MAX_SIDE = 1600;
const SMALL_MAX_SIDE = 640;
// hazard: sem limite de pixels, um PNG pequeno em bytes mas com dimensões
// gigantes ("decompression bomb") esgota a memória do container.
const MAX_INPUT_PIXELS = 40_000_000;

// why: o container da API tem 384 MB (deploy/vps/docker-compose.yml); o cache
// de operações do libvips seguraria imagens decodificadas entre requisições.
sharp.cache(false);

@Injectable()
export class SharpImageProcessor implements ImageProcessor {
  async process(input: Buffer): Promise<ProcessedImage> {
    let metadata: sharp.Metadata;
    try {
      // why: metadata() só lê o cabeçalho, sem decodificar; o limite de pixels
      // fica para a checagem abaixo, que dá uma mensagem própria.
      metadata = await sharp(input, { limitInputPixels: false }).metadata();
    } catch {
      throw new InvalidImageError("O arquivo enviado não é uma imagem válida");
    }
    if (!metadata.format || !ACCEPTED_FORMATS.has(metadata.format)) {
      throw new InvalidImageError("Envie fotos em JPG, PNG, WebP ou AVIF");
    }
    // why: a orientação EXIF troca largura e altura em fotos de celular.
    const rotated = (metadata.orientation ?? 1) >= 5;
    const width = (rotated ? metadata.height : metadata.width) ?? 0;
    const height = (rotated ? metadata.width : metadata.height) ?? 0;
    if (width * height > MAX_INPUT_PIXELS) {
      throw new InvalidImageError(
        "A foto tem resolução alta demais (máximo de 40 megapixels). Envie uma versão menor.",
      );
    }
    if (width < MIN_WIDTH || height < MIN_HEIGHT) {
      throw new InvalidImageError(
        `A foto precisa ter pelo menos ${MIN_WIDTH} × ${MIN_HEIGHT} pixels`,
      );
    }

    // hazard: em sequência de propósito — as duas versões em paralelo dobram o
    // pico de memória de uma foto grande dentro do limite de 384 MB.
    const large = await this.render(input, LARGE_MAX_SIDE);
    const small = await this.render(input, SMALL_MAX_SIDE);
    return { contentType: "image/webp", extension: "webp", large, small };
  }

  // invariant: a saída nunca leva metadados (o sharp só os copia com
  // .withMetadata()) — EXIF de celular costuma ter as coordenadas GPS.
  private async render(input: Buffer, maxSide: number): Promise<ProcessedImageVariant> {
    const { data, info } = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({
        width: maxSide,
        height: maxSide,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    return { body: data, width: info.width, height: info.height };
  }
}
