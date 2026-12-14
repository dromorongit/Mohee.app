import type { Prisma } from "@prisma/client"

import { requireUser } from "@/server/require-user"
import { prisma } from "@/server/db"

import PageShell from "@/components/page-shell"
import { Avatar } from "@/components/avatar"
import { FollowButton } from "@/components/follow-button"

const PAGE_SIZE = 20

type UserClient = {
  id: string
  username: string | null
  displayName: string | null
  profileImageUrl: string | null
  isFollowing: boolean
}

type PeopleSearchParams = {
  q?: string
  cursor?: string
}

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<PeopleSearchParams>
}) {
  const { q = "", cursor } = (await searchParams) as PeopleSearchParams
  const viewer = await requireUser()

  const where: Prisma.UserWhereInput = {
    isActive: true,
    id: { not: viewer.id },
    blocking: { none: { blockedId: viewer.id } },
    blockedBy: { none: { blockerId: viewer.id } },
  }

  if (q) {
    where.OR = [
      { username: { contains: q, mode: "insensitive" } },
      { displayName: { contains: q, mode: "insensitive" } },
    ]
  }

  const [users, follows] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE + 1,
      cursor: cursor ? { id: cursor } : undefined,
      select: {
        id: true,
        username: true,
        displayName: true,
        profileImageUrl: true,
      },
    }),
    prisma.follow.findMany({
      where: { followerId: viewer.id },
      select: { followingId: true },
    }),
  ])

  const hasMore = users.length > PAGE_SIZE
  const pageUsers = users.slice(0, PAGE_SIZE)
  const nextCursor = hasMore ? pageUsers[pageUsers.length - 1]?.id : undefined

  const followingIds = new Set(follows.map((follow) => follow.followingId))

  const clients: UserClient[] = pageUsers.map((user) => ({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    profileImageUrl: user.profileImageUrl,
    isFollowing: followingIds.has(user.id),
  }))

  return (
    <PageShell>
      <h1 className="text-xl font-bold tracking-tight mb-1">People</h1>
      <p className="text-xs opacity-70 mb-4">Active members, newest joined first.</p>

      <form action="" method="get" className="flex gap-2 mb-4">
        <label htmlFor="people-search" className="sr-only">
          Search people
        </label>
        <input
          id="people-search"
          name="q"
          defaultValue={q}
          placeholder="Search by name or username"
          className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-ink/20 bg-background text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange"
        />
        <button
          className="px-4 py-2 text-sm font-semibold rounded-lg border border-orange bg-orange text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange"
        >
          Search
        </button>
      </form>

      {clients.length === 0 ? (
        <p className="text-sm opacity-70 text-center">
          {q ? "No users found." : "No users to show."}
        </p>
      ) : (
        <div className="flex flex-col gap-0">
          {clients.map((user) => (
            <article
              key={user.id}
              className="flex items-center gap-3 pt-4 border-t border-ink/10"
            >
              <Avatar
                username={user.username ?? undefined}
                displayName={user.displayName ?? undefined}
                imageUrl={user.profileImageUrl ?? undefined}
                size={44}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">
                  {user.displayName ?? user.username ?? "User"}
                </p>
                {user.username && (
                  <p className="text-xs opacity-70 truncate">
                    @{user.username}
                  </p>
                )}
              </div>
              <FollowButton targetUserId={user.id} following={user.isFollowing} />
            </article>
          ))}
        </div>
      )}

      {nextCursor && (
        <a
          href={`?cursor=${encodeURIComponent(nextCursor)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
          className="px-4 py-2 text-sm font-semibold underline underline-offset-4 opacity-80"
        >
          Load more
        </a>
      )}
    </PageShell>
  )
}
