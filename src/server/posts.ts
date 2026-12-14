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

const FEED_PAGE_SIZE = 20

export type FeedCursor = {
  createdAt: Date
  id: string
}

export type FeedResult = {
  posts: Prisma.PostGetPayload<{ select: typeof postSelect }>[]
  hasMore: boolean
  nextCursor: FeedCursor | null
}

export async function getFeedPosts(
  viewerId: string,
  cursor?: FeedCursor,
): Promise<FeedResult> {
  const where: Prisma.PostWhereInput = {
    AND: [
      visiblePostsWhere(viewerId),
      {
        OR: [
          { userId: viewerId },
          {
            user: {
              followers: { some: { followerId: viewerId } },
            },
          },
        ],
      },
      ...(cursor
        ? [
            {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                { createdAt: cursor.createdAt, id: { lt: cursor.id } },
              ],
            },
          ]
        : []),
    ],
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: FEED_PAGE_SIZE + 1,
    select: postSelect,
  })

  const hasMore = posts.length > FEED_PAGE_SIZE
  const page = posts.slice(0, FEED_PAGE_SIZE)

  return {
    posts: page,
    hasMore,
    nextCursor: hasMore
      ? {
          createdAt: page[FEED_PAGE_SIZE - 1].createdAt,
          id: page[FEED_PAGE_SIZE - 1].id,
        }
      : null,
  }
}
