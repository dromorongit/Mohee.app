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

const COVER_MAX_INPUT_PIXELS = 100 * 1024 * 1024 // 100 megapixels
const COVER_ALLOWED_INPUT_FORMATS = ["jpeg", "png", "webp"]
const COVER_WIDTH = 1200
const COVER_HEIGHT = 400

export async function processCoverImage(buffer: Buffer): Promise<Buffer> {
  const pipeline = sharp(buffer, { limitInputPixels: COVER_MAX_INPUT_PIXELS })

  let metadata: sharp.Metadata
  try {
    metadata = await pipeline.metadata()
  } catch {
    throw new ImageProcessError("We couldn't read that image. Try a JPEG or PNG.")
  }

  if (
    !metadata.format ||
    !COVER_ALLOWED_INPUT_FORMATS.includes(metadata.format)
  ) {
    throw new ImageProcessError("Unsupported image format. Use a JPEG or PNG.")
  }

  try {
    return await pipeline
      .rotate()
      .resize({
        width: COVER_WIDTH,
        height: COVER_HEIGHT,
        fit: "cover",
        position: "center",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer()
  } catch {
    throw new ImageProcessError("We couldn't process that image. Try a JPEG or PNG.")
  }
}

const POST_MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB
const POST_MAX_INPUT_PIXELS = 50 * 1024 * 1024 // 50 megapixels
const POST_MAX_DIMENSION = 1600
const POST_ALLOWED_INPUT_FORMATS = ["jpeg", "png", "webp"]

export class PostImageProcessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "PostImageProcessError"
  }
}

export async function processPostImage(buffer: Buffer): Promise<Buffer> {
  if (buffer.length > POST_MAX_FILE_BYTES) {
    throw new PostImageProcessError("That image is too large. Max 5 MB.")
  }

  const pipeline = sharp(buffer, { limitInputPixels: POST_MAX_INPUT_PIXELS })

  let metadata: sharp.Metadata
  try {
    metadata = await pipeline.metadata()
  } catch {
    throw new PostImageProcessError(
      "We couldn't read that image. Try a JPEG, PNG, or WebP.",
    )
  }

  if (
    !metadata.format ||
    !POST_ALLOWED_INPUT_FORMATS.includes(metadata.format)
  ) {
    throw new PostImageProcessError(
      "Unsupported image format. Use a JPEG, PNG, or WebP.",
    )
  }

  if (metadata.pages && metadata.pages > 1) {
    throw new PostImageProcessError("Animated images are not supported.")
  }

  try {
    return await pipeline
      .rotate()
      .resize({
        width: POST_MAX_DIMENSION,
        height: POST_MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 6 })
      .toBuffer()
  } catch {
    throw new PostImageProcessError(
      "We couldn't process that image. Try a JPEG, PNG, or WebP.",
    )
  }
}
