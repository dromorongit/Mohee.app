import { notFound } from "next/navigation"

import { requireOnboardedUser } from "@/server/require-onboarded-user"
import { prisma } from "@/server/db"
import { visiblePostsWhere, postSelect } from "@/server/posts"

import PageShell from "@/components/page-shell"
import { Avatar } from "@/components/avatar"
import { PrimaryButton } from "@/components/primary-button"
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

  return (
    <PageShell>
      <div className="flex flex-col items-center gap-4 text-center">
        <Avatar
          username={user.username ?? undefined}
          displayName={user.displayName ?? undefined}
          size={88}
          imageUrl={user.profileImageUrl ?? undefined}
        />
        <h1 className="text-2xl font-bold tracking-tight">
          {user.displayName ?? user.username}
        </h1>
        <p className="text-base opacity-80">@{user.username}</p>
        <p
          className={`text-xs font-semibold rounded-full border border-ink/20 px-3 py-1 ${
            user.userType === "CREATOR" ? "bg-sky/10" : "bg-peach/10"
          }`}
        >
          {user.userType === "CREATOR" ? "Creator" : "Student"}
        </p>
        {user.school && <p className="text-sm opacity-80">{user.school}</p>}
        {user.bio && (
          <p className="text-sm max-w-xs text-center opacity-90">{user.bio}</p>
        )}
        {isOwn && (
          <a href="/settings/profile" className="w-full">
            <PrimaryButton>Edit profile</PrimaryButton>
          </a>
        )}
        {isOwn && <PostComposer />}
      </div>

      <div className="w-full mt-6 border-t border-ink/10 pt-4">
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
