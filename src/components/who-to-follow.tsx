import Link from "next/link"

import { Avatar } from "@/components/avatar"
import { FollowButton } from "@/components/follow-button"
import { getSuggestedUsers } from "@/server/users"

type WhoToFollowProps = {
  viewerId: string
}

export default async function WhoToFollow({ viewerId }: WhoToFollowProps) {
  const suggestions = await getSuggestedUsers(viewerId, 3)

  if (suggestions.length === 0) {
    return null
  }

  return (
    <section className="w-full mb-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-semibold">Who to Follow</h2>
        <Link
          href="/people"
          className="text-xs font-semibold underline underline-offset-4 hover:text-orange-deep"
        >
          See All →
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {suggestions.map((user) => (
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
            <FollowButton targetUserId={user.id} following={false} />
          </article>
        ))}
      </div>
    </section>
  )
}
