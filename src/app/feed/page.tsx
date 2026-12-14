import { requireUser } from "@/server/require-user"
import { getFeedPosts, type FeedCursor } from "@/server/posts"

import PageShell from "@/components/page-shell"
import { Avatar } from "@/components/avatar"
import { PostComposer } from "@/components/post-composer"
import { PostDeleteButton } from "@/components/post-delete-button"
import Link from "next/link"

type FeedSearchParams = {
  cursor?: string
}

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<FeedSearchParams>
}) {
  const viewer = await requireUser()

  let cursor: FeedCursor | undefined
  const rawCursor = (await searchParams).cursor
  if (rawCursor) {
    try {
      cursor = JSON.parse(rawCursor) as FeedCursor
    } catch {
      cursor = undefined
    }
  }

  const { posts, nextCursor } = await getFeedPosts(viewer.id, cursor)

  const isOwn = (post: { userId: string }) => post.userId === viewer.id

  return (
    <PageShell>
      <h1 className="text-xl font-bold tracking-tight mb-1">Feed</h1>
      <PostComposer />

      {posts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 text-center py-8">
          <p className="text-sm opacity-70">
            You&apos;re not following anyone yet.
          </p>
          <Link
            href="/people"
            className="text-sm font-semibold underline underline-offset-4 hover:text-orange-deep"
          >
            Find people to follow
          </Link>
        </div>
      ) : (
        <>
          <div className="w-full border-t border-ink/10 pt-4 px-4 mb-4">
            <h2 className="text-sm font-semibold mb-3">Feed</h2>
            <div className="flex flex-col gap-4">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col gap-2 pt-4 border-t border-ink/10"
                >
                  <div className="flex items-start gap-3">
                    <Avatar
                      username={post.user.username ?? undefined}
                      displayName={post.user.displayName ?? undefined}
                      imageUrl={post.user.profileImageUrl ?? undefined}
                      size={32}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight truncate">
                        {post.user.displayName ?? post.user.username ?? "User"}
                      </p>
                      {post.user.username && (
                        <p className="text-xs opacity-70 truncate">
                          @{post.user.username}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {post.text}
                  </p>
                  {post.imageUrl && (
                    <img
                      src={`/api/posts/${post.id}/image`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="max-h-[400px] w-full rounded-lg object-cover cursor-pointer"
                    />
                  )}
                  <p className="text-xs opacity-60 text-right">
                    {new Date(post.createdAt).toLocaleString()}
                  </p>
                  {isOwn(post) && <PostDeleteButton postId={post.id} />}
                </article>
              ))}
            </div>
          </div>
          {nextCursor && (
            <a
              href={`?cursor=${encodeURIComponent(JSON.stringify(nextCursor))}`}
              className="px-4 py-2 text-sm font-semibold underline underline-offset-4 opacity-80"
            >
              Load more
            </a>
          )}
        </>
      )}
    </PageShell>
  )
}
