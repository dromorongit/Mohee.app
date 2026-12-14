import type { Prisma } from "@prisma/client"

import { prisma } from "@/server/db"

const visibleAuthorFields = {
  id: true,
  username: true,
  displayName: true,
  profileImageUrl: true,
}

export const postSelect = {
  id: true,
  text: true,
  imageUrl: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
  user: {
    select: visibleAuthorFields,
  },
}

export type VisiblePost = Prisma.PostGetPayload<{ select: typeof postSelect }> | null

export function visiblePostsWhere(viewerId: string): Prisma.PostWhereInput {
  return {
    isDeleted: false,
    user: {
      isActive: true,
      blocking: { none: { blockedId: viewerId } },
      blockedBy: { none: { blockerId: viewerId } },
    },
  }
}

export async function getVisiblePost(
  viewerId: string,
  postId: string,
): Promise<VisiblePost> {
  const viewer = await prisma.user.findUnique({
    where: { id: viewerId },
    select: { id: true, isActive: true },
  })
  if (!viewer || !viewer.isActive) return null

  return prisma.post.findFirst({
    where: { id: postId, ...visiblePostsWhere(viewerId) },
    select: postSelect,
  })
}
