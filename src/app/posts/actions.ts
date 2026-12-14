"use server"

import { prisma } from "@/server/db"
import { requireUser } from "@/server/require-user"
import { postCreationSchema } from "@/lib/validation/post"
import { processPostImage } from "@/server/images"
import { uploadPostImage, deletePostImage } from "@/server/post-images"
import { postRateLimit, recordPostAttempt } from "@/server/rate-limit"
import { z } from "zod"

export type CreatePostState = {
  fieldErrors?: Record<string, string[]>
  formErrors?: string[]
  success?: boolean
}

const IMAGE_ERROR_MESSAGE =
  "We couldn't use that image. Try a JPEG, PNG, or WebP."
const SAVE_ERROR_MESSAGE = "We couldn't create your post. Try again."

function buildFieldErrors(error: {
  issues: Array<{ path: unknown[]; message: string }>
}): CreatePostState {
  const fieldErrors: Record<string, string[]> = {}
  const formErrors: string[] = []
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "")
    if (key) {
      if (!fieldErrors[key]) fieldErrors[key] = []
      fieldErrors[key].push(issue.message)
    } else {
      formErrors.push(issue.message)
    }
  }
  return { fieldErrors, formErrors }
}

export async function createPost(
  _prev: CreatePostState | null,
  formData: FormData,
): Promise<CreatePostState> {
  const user = await requireUser()

  // Confirm the user still exists and is active in the database.
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, isActive: true },
  })
  if (!dbUser || !dbUser.isActive) {
    return { formErrors: ["Please log in again."] }
  }

  // Per-user rate limit, before any image processing.
  if (!postRateLimit(user.id).allowed) {
    recordPostAttempt(user.id)
    return { formErrors: ["You've created too many posts recently. Try again later."] }
  }
  recordPostAttempt(user.id)

  // Only the fields the client is allowed to supply are read; everything else
  // is ignored.
  const textEntry = formData.get("text")
  const text = typeof textEntry === "string" ? textEntry : ""
  const imageEntry = formData.get("image")
  const imageFile = imageEntry instanceof File ? imageEntry : null

  const parsed = postCreationSchema.safeParse({ text })
  if (!parsed.success) {
    return buildFieldErrors(parsed.error)
  }

  let imageKey: string | null = null
  if (imageFile && imageFile.size > 0) {
    let buffer: Buffer
    try {
      const arrayBuffer = await imageFile.arrayBuffer()
      buffer = Buffer.from(arrayBuffer)
    } catch {
      return { formErrors: ["We couldn't read that image. Try again."] }
    }

    let processed: Buffer
    try {
      processed = await processPostImage(buffer)
    } catch {
      return { formErrors: [IMAGE_ERROR_MESSAGE] }
    }

    try {
      imageKey = await uploadPostImage(user.id, processed)
    } catch {
      return { formErrors: [SAVE_ERROR_MESSAGE] }
    }
  }

  try {
    await prisma.post.create({
      data: {
        userId: user.id,
        text: parsed.data.text,
        imageUrl: imageKey ?? null,
      },
    })
  } catch {
    // Roll back the uploaded object if the database insert failed.
    if (imageKey) {
      try {
        await deletePostImage(imageKey)
      } catch {
        // Best-effort cleanup of the orphaned object.
      }
    }
    return { formErrors: [SAVE_ERROR_MESSAGE] }
  }

  return { success: true }
}

export type DeletePostState = {
  formErrors?: string[]
  success?: boolean
}

const DELETE_ERROR_MESSAGE = "We couldn't delete that post. Try again."

export async function deletePost(
  _prev: DeletePostState | null,
  formData: FormData,
): Promise<DeletePostState> {
  const user = await requireUser()

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, isActive: true },
  })
  if (!dbUser || !dbUser.isActive) {
    return { formErrors: ["Please log in again."] }
  }

  const postIdEntry = formData.get("postId")
  const parsed = z.string().uuid().safeParse(postIdEntry)
  if (!parsed.success) {
    return { formErrors: [DELETE_ERROR_MESSAGE] }
  }
  const postId = parsed.data

  let post: { id: string; imageUrl: string | null } | null
  try {
    post = await prisma.post.update({
      where: { id: postId, userId: user.id, isDeleted: false },
      data: { isDeleted: true },
      select: { id: true, imageUrl: true },
    })
  } catch {
    return { formErrors: [DELETE_ERROR_MESSAGE] }
  }

  const unresolvedReport = await prisma.report.findFirst({
    where: {
      targetType: "POST",
      targetId: postId,
      status: "OPEN",
    },
  })

  if (!unresolvedReport && post?.imageUrl) {
    try {
      await deletePostImage(post.imageUrl)
      await prisma.post.update({
        where: { id: postId },
        data: { imageUrl: null },
      })
    } catch {
      console.error(postId)
    }
  }

  return { success: true }
}
