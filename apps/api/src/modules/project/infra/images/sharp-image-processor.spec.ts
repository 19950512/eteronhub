import sharp from "sharp";
import { InvalidImageError } from "../../application/ports/image-processor.port";
import { SharpImageProcessor } from "./sharp-image-processor";

async function jpegWithGps(width: number, height: number): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: { r: 40, g: 80, b: 120 } },
  })
    .jpeg()
    .withExif({
      IFD0: { Make: "CelularTeste", Model: "X1" },
      IFD3: { GPSLatitudeRef: "S", GPSLatitude: "19/1 55/1 0/1" },
    })
    .toBuffer();
}

describe("SharpImageProcessor", () => {
  const processor = new SharpImageProcessor();

  it("gera WebP grande e miniatura, sem nenhum metadado EXIF", async () => {
    const input = await jpegWithGps(3000, 2000);
    expect((await sharp(input).metadata()).exif).toBeDefined();

    const result = await processor.process(input);

    expect(result.contentType).toBe("image/webp");
    expect(result.large).toMatchObject({ width: 1600, height: 1067 });
    expect(result.small).toMatchObject({ width: 640, height: 427 });
    for (const variant of [result.large, result.small]) {
      const metadata = await sharp(variant.body).metadata();
      expect(metadata.format).toBe("webp");
      expect(metadata.exif).toBeUndefined();
    }
  });

  it("não amplia foto menor que o tamanho grande", async () => {
    const result = await processor.process(await jpegWithGps(800, 600));
    expect(result.large).toMatchObject({ width: 800, height: 600 });
  });

  it("recusa arquivo que não é imagem", async () => {
    await expect(processor.process(Buffer.from("%PDF-1.7 falso"))).rejects.toThrow(
      InvalidImageError,
    );
  });

  it("recusa foto acima de 40 megapixels com mensagem clara", async () => {
    const huge = await sharp({
      create: { width: 8200, height: 5000, channels: 3, background: "#123" },
    })
      .jpeg({ quality: 30 })
      .toBuffer();
    await expect(processor.process(huge)).rejects.toThrow(/40 megapixels/);
  });

  it("recusa foto pequena demais", async () => {
    await expect(processor.process(await jpegWithGps(300, 200))).rejects.toThrow(
      InvalidImageError,
    );
  });
});
