import sharp from "sharp"

const MAX_INPUT_PIXELS = 100 * 1024 * 1024 // 100 megapixels
const ALLOWED_INPUT_FORMATS = ["jpeg", "png", "webp"]

export type ImageProcessOptions = {
  maxSize: number
  square: boolean
}

export class ImageProcessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ImageProcessError"
  }
}

export async function processImage(
  buffer: Buffer,
  options: ImageProcessOptions,
): Promise<Buffer> {
  const pipeline = sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })

  let metadata: sharp.Metadata
  try {
    metadata = await pipeline.metadata()
  } catch {
    throw new ImageProcessError("We couldn't read that image. Try a JPEG or PNG.")
  }

  if (
    !metadata.format ||
    !ALLOWED_INPUT_FORMATS.includes(metadata.format)
  ) {
    throw new ImageProcessError("Unsupported image format. Use a JPEG or PNG.")
  }

  try {
    return await pipeline
      .rotate()
      .resize({
        width: options.maxSize,
        height: options.square ? options.maxSize : undefined,
        fit: options.square ? "cover" : "inside",
        position: "center",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer()
  } catch {
    throw new ImageProcessError("We couldn't process that image. Try a JPEG or PNG.")
  }
}
