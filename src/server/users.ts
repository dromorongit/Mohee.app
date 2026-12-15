import type { Prisma } from "@prisma/client"

import { prisma } from "@/server/db"

export type SuggestedUser = {
  id: string
  username: string | null
  displayName: string | null
  profileImageUrl: string | null
}

export async function getSuggestedUsers(
  viewerId: string,
  limit = 3,
): Promise<SuggestedUser[]> {
  const where: Prisma.UserWhereInput = {
    isActive: true,
    id: { not: viewerId },
    blocking: { none: { blockedId: viewerId } },
    blockedBy: { none: { blockerId: viewerId } },
    followers: { none: { followerId: viewerId } },
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      username: true,
      displayName: true,
      profileImageUrl: true,
    },
  })

  return users.map((user) => ({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    profileImageUrl: user.profileImageUrl,
  }))
}
