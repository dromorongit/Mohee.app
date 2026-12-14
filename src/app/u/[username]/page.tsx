import { notFound } from "next/navigation"
import Image from "next/image"

import { requireOnboardedUser } from "@/server/require-onboarded-user"
import { prisma } from "@/server/db"
import { visiblePostsWhere, postSelect } from "@/server/posts"

import PageShell from "@/components/page-shell"
import { Avatar } from "@/components/avatar"
import { PrimaryButton } from "@/components/primary-button"
import { ShareButton } from "@/components/share-button"
import { PostComposer } from "@/components/post-composer"
import { PostDeleteButton } from "@/components/post-delete-button"

type PostClient = {
  id: string
  text: string
  hasImage: boolean
  createdAt: Date
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const normalized = String(username ?? "").trim().toLowerCase()

  const viewer = await requireOnboardedUser()

  const user = await prisma.user.findUnique({
    where: { username: normalized },
    select: {
      id: true,
      username: true,
      displayName: true,
      userType: true,
      bio: true,
      school: true,
      profileImageUrl: true,
      createdAt: true,
      isActive: true,
    },
  })

  if (!user || !user.isActive) {
    notFound()
  }

  const isOwn = viewer.id === user.id

  const [postCount, followerCount, followingCount] = await Promise.all([
    prisma.post.count({
      where: { ...visiblePostsWhere(viewer.id), userId: user.id },
    }),
    prisma.follow.count({
      where: { followingId: user.id, follower: { isActive: true } },
    }),
    prisma.follow.count({
      where: { followerId: user.id, following: { isActive: true } },
    }),
  ])

  const posts = await prisma.post.findMany({
    where: {
      ...visiblePostsWhere(viewer.id),
      userId: user.id,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: postSelect,
  })

  const clientPosts: PostClient[] = posts.map((post) => ({
    id: post.id,
    text: post.text,
    hasImage: Boolean(post.imageUrl),
    createdAt: post.createdAt,
  }))

  const roleBadge =
    user.userType === "CREATOR" ? (
      <span className="text-xs font-semibold rounded-full border border-ink/20 bg-sky/10 px-3 py-1 flex items-center gap-1">
        <svg
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink"
          aria-hidden="true"
        >
          <path d="M2 6l2-2 2 2 2-2 2 2H2z" />
        </svg>
        Creator
      </span>
    ) : (
      <span className="text-xs font-semibold rounded-full border border-ink/20 bg-peach/10 px-3 py-1">
        Student
      </span>
    )

  return (
    <PageShell>
      <header className="flex items-center gap-2 mb-2">
        <Image
          src="/brand/mundieapplogo.png"
          alt="Mundie logo"
          width={32}
          height={32}
          className="rounded"
          priority
        />
        <span className="text-xl font-bold tracking-tight">Mundie</span>
      </header>

      <section className="relative w-full mb-2">
        <div className="w-full h-32 rounded-2xl bg-gradient-to-br from-orange via-orange/90 to-peach" />
        <div className="flex items-end gap-3 -mt-16 px-4">
          <div className="relative">
            <Avatar
              username={user.username ?? undefined}
              displayName={user.displayName ?? undefined}
              size={88}
              imageUrl={user.profileImageUrl ?? undefined}
              className="ring-4 ring-background"
            />
            {isOwn && (
              <a
                href="/settings/profile"
                className="absolute right-1 bottom-1 min-h-[44px] min-w-[44px] rounded-full border border-ink/20 bg-background text-ink flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange"
                aria-label="Change profile photo"
              >
                <svg
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-ink"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="1" y="1" rx="2" ry="2" />
                  <circle cx="8" cy="9" r="3" />
                </svg>
              </a>
            )}
          </div>
          <div className="flex flex-col leading-tight">
            <h1 className="text-xl font-bold tracking-tight max-w-[240px] line-clamp-2">
              {user.displayName ?? user.username}
            </h1>
            <p className="text-xs opacity-80">@{user.username}</p>
            <div className="flex items-center gap-1 mt-0.5">{roleBadge}</div>
            {user.school && (
              <p className="text-xs opacity-70 mt-0.5 line-clamp-1 max-w-[240px]">
                {user.school}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="w-full">
        <div className="flex justify-between px-4 mb-1">
          <div className="text-center">
            <p className="text-sm font-bold">{postCount}</p>
            <p className="text-xs opacity-70">Posts</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold">{followerCount}</p>
            <p className="text-xs opacity-70">Followers</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold">{followingCount}</p>
            <p className="text-xs opacity-70">Following</p>
          </div>
        </div>
      </div>

      {isOwn && (
        <div className="w-full px-4 mb-2">
          <div className="flex gap-2">
            <a href="/settings/profile" className="flex-1">
              <PrimaryButton>Edit Profile</PrimaryButton>
            </a>
            <ShareButton />
          </div>
        </div>
      )}

      {user.bio && (
        <p className="px-4 text-sm max-w-[300px] line-clamp-3 opacity-90 mb-2">
          {user.bio}
        </p>
      )}

      {isOwn && <PostComposer />}

      <div className="w-full border-t border-ink/10 pt-4 px-4">
        <h2 className="text-sm font-semibold mb-3">Posts</h2>
        {clientPosts.length === 0 ? (
          <p className="text-sm opacity-70 text-center">
            {isOwn ? "Share your first post soon." : "No posts yet."}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {clientPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col gap-2 pt-4 border-t border-ink/10"
              >
                <p className="text-sm whitespace-pre-wrap break-words">
                  {post.text}
                </p>
                {post.hasImage && (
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
                {isOwn && <PostDeleteButton postId={post.id} />}
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}
