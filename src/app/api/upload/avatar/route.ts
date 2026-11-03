import { randomUUID } from "crypto"

import { prisma } from "@/server/db"
import { getOptionalUser } from "@/server/require-user"
import { deleteObject, putObject } from "@/server/storage"
import { processImage } from "@/server/images"

const MAX_FILE_BYTES = 5 * 1024 * 1024
const UPLOADS_PER_HOUR = 10
const UPLOAD_WINDOW_MS = 60 * 60 * 1000

const uploadTimes = new Map<string, number[]>()

function enforceRateLimit(userId: string): boolean {
  const now = Date.now()
  const windowStart = now - UPLOAD_WINDOW_MS
  const stamps = (uploadTimes.get(userId) ?? []).filter(
    (time) => time > windowStart,
  )
  if (stamps.length === 0) {
    uploadTimes.delete(userId)
    return true
  }
  if (stamps.length >= UPLOADS_PER_HOUR) {
    return false
  }
  stamps.push(now)
  uploadTimes.set(userId, stamps)
  return true
}

function imageUrlToKey(imageUrl: string | null): string | null {
  if (!imageUrl) return null
  const prefix = "/api/images/"
  if (!imageUrl.startsWith(prefix)) return null
  return imageUrl.slice(prefix.length)
}

function isOwnAvatarKey(key: string, userId: string): boolean {
  return key.startsWith(`avatars/${userId}/`)
}

function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status })
}

export const runtime = "nodejs"

export async function POST(req: Request): Promise<Response> {
  const user = await getOptionalUser()
  if (!user) {
    return errorResponse("Please log in again.", 401)
  }

  if (!enforceRateLimit(user.id)) {
    return errorResponse(
      "You've uploaded too many photos recently. Try again later.",
      429,
    )
  }

  const contentLength = req.headers.get("content-length")
  const length = contentLength ? Number(contentLength) : NaN
  if (!Number.isNaN(length) && length > 6 * 1024 * 1024) {
    return errorResponse("That file is too large. Try a smaller photo.", 413)
  }

  let file: File | null
  try {
    const formData = await req.formData()
    file = formData.get("file") as File | null
  } catch {
    return errorResponse("Could not read the upload. Try again.", 400)
  }

  if (!(file instanceof File) || file.size === 0) {
    return errorResponse("No file provided.", 400)
  }

  if (file.size > MAX_FILE_BYTES) {
    return errorResponse("That file is too large. Try a smaller photo.", 400)
  }

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  let processed: Buffer
  try {
    processed = await processImage(buffer, { maxSize: 512, square: true })
  } catch {
    return errorResponse("We couldn't use that image. Try a JPEG or PNG.", 400)
  }

  const key = `avatars/${user.id}/${randomUUID()}.webp`
  const imageUrl = `/api/images/${key}`

  // Read the previous URL before saving anything: prisma.user.update returns
  // the NEW row, so reading after the update would lose the old URL and the
  // cleanup logic would delete the photo that was just uploaded.
  const previous = await prisma.user.findUnique({
    where: { id: user.id },
    select: { profileImageUrl: true },
  })

  try {
    await putObject(key, processed, "image/webp")
  } catch (error) {
    console.error("Failed to upload avatar:", error instanceof Error ? error.message : String(error))
    return errorResponse("We couldn't save your photo. Try again.", 500)
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { profileImageUrl: imageUrl },
    })
  } catch {
    try {
      await deleteObject(key)
    } catch {
      // Best-effort cleanup of the orphaned object.
    }
    return errorResponse("We couldn't save your photo. Try again.", 500)
  }

  // Only delete the previous avatar when it belongs to this user and is not
  // the image that was just uploaded.
  const previousKey = imageUrlToKey(previous?.profileImageUrl ?? null)
  if (
    previousKey &&
    previousKey !== key &&
    isOwnAvatarKey(previousKey, user.id)
  ) {
    try {
      await deleteObject(previousKey)
    } catch {
      // Best-effort: a failed delete must not fail the upload.
    }
  }

  return Response.json({ imageUrl })
}

export async function DELETE(): Promise<Response> {
  const user = await getOptionalUser()
  if (!user) {
    return errorResponse("Please log in again.", 401)
  }

  const current = await prisma.user.findUnique({
    where: { id: user.id },
    select: { profileImageUrl: true },
  })

  await prisma.user.update({
    where: { id: user.id },
    data: { profileImageUrl: null },
  })

  const previousKey = imageUrlToKey(current?.profileImageUrl ?? null)
  if (previousKey && isOwnAvatarKey(previousKey, user.id)) {
    try {
      await deleteObject(previousKey)
    } catch {
      // Best-effort: a failed delete must not fail the request.
    }
  }

  return new Response(null, { status: 204 })
}
