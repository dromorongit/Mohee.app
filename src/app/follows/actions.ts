"use server"

import { prisma } from "@/server/db"
import { requireUser } from "@/server/require-user"
import { followRateLimit, recordFollowAttempt } from "@/server/rate-limit"
import { z } from "zod"

export type FollowState = {
  following?: boolean
  formErrors?: string[]
  success?: boolean
}

const FOLLOW_ERROR_MESSAGE = "We couldn't do that. Try again."

export async function followUser(
  _prev: FollowState | null,
  formData: FormData,
): Promise<FollowState> {
  const user = await requireUser()

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, isActive: true },
  })
  if (!dbUser || !dbUser.isActive) {
    return { formErrors: ["Please log in again."] }
  }

  const targetUserIdEntry = formData.get("targetUserId")
  const parsed = z.string().uuid().safeParse(targetUserIdEntry)
  if (!parsed.success) {
    return { formErrors: [FOLLOW_ERROR_MESSAGE] }
  }
  const targetUserId = parsed.data

  if (targetUserId === user.id) {
    return { formErrors: ["You can't follow yourself."] }
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, isActive: true },
  })
  if (!target || !target.isActive) {
    return { formErrors: ["That user can't be followed."] }
  }

  const block = await prisma.block.findFirst({
    where: {
      OR: [
        { blockerId: user.id, blockedId: targetUserId },
        { blockerId: targetUserId, blockedId: user.id },
      ],
    },
  })
  if (block) {
    return { formErrors: ["You can't follow that user."] }
  }

  if (!followRateLimit(user.id).allowed) {
    recordFollowAttempt(user.id)
    return { formErrors: [FOLLOW_ERROR_MESSAGE] }
  }
  recordFollowAttempt(user.id)

  try {
    await prisma.follow.create({
      data: { followerId: user.id, followingId: targetUserId },
    })
  } catch (error) {
    const prismaError = error as { code?: string }
    if (prismaError.code === "P2002") {
      // Unique constraint: already following. Treat as success.
      return { success: true, following: true }
    }
    return { formErrors: [FOLLOW_ERROR_MESSAGE] }
  }

  return { success: true, following: true }
}

export async function unfollowUser(
  _prev: FollowState | null,
  formData: FormData,
): Promise<FollowState> {
  const user = await requireUser()

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, isActive: true },
  })
  if (!dbUser || !dbUser.isActive) {
    return { formErrors: ["Please log in again."] }
  }

  const targetUserIdEntry = formData.get("targetUserId")
  const parsed = z.string().uuid().safeParse(targetUserIdEntry)
  if (!parsed.success) {
    return { formErrors: [FOLLOW_ERROR_MESSAGE] }
  }
  const targetUserId = parsed.data

  if (targetUserId === user.id) {
    return { formErrors: ["You can't unfollow yourself."] }
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, isActive: true },
  })
  if (!target || !target.isActive) {
    return { formErrors: ["That user can't be unfollowed."] }
  }

  if (!followRateLimit(user.id).allowed) {
    recordFollowAttempt(user.id)
    return { formErrors: [FOLLOW_ERROR_MESSAGE] }
  }
  recordFollowAttempt(user.id)

  await prisma.follow.deleteMany({
    where: { followerId: user.id, followingId: targetUserId },
  })

  return { success: true, following: false }
}
