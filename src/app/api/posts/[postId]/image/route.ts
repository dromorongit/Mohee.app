import { z } from "zod"

import { auth } from "@/server/auth"
import { getObject } from "@/server/storage"
import { getVisiblePost } from "@/server/posts"
import { Readable } from "stream"

export const runtime = "nodejs"

function isNotFoundError(error: unknown): boolean {
  if (error === null || error === undefined) return false
  const maybe = error as {
    code?: string
    name?: string
    $metadata?: { httpStatusCode?: number }
  }
  if (maybe.code === "NoSuchKey") return true
  if (maybe.name === "NoSuchKey") return true
  return maybe.$metadata?.httpStatusCode === 404
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ postId: string }> },
): Promise<Response> {
  const session = await auth()
  if (!session?.user) {
    return new Response(null, { status: 401 })
  }

  const { postId } = await params
  const parsed = z.string().uuid().safeParse(postId)
  if (!parsed.success) {
    return new Response(null, { status: 404 })
  }

  const post = await getVisiblePost(session.user.id, parsed.data)
  if (!post || !post.imageUrl) {
    return new Response(null, { status: 404 })
  }

  let body: ReadableStream
  let contentLength = 0

  try {
    const object = await getObject(post.imageUrl)
    body = Readable.toWeb(object.body as unknown as Readable) as unknown as ReadableStream
    contentLength = object.contentLength
  } catch (error) {
    if (isNotFoundError(error)) {
      return new Response(null, { status: 404 })
    }
    console.error(
      "Failed to fetch post image:",
      error instanceof Error ? error.message : String(error),
    )
    return new Response(null, { status: 500 })
  }

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(contentLength > 0 ? { "Content-Length": String(contentLength) } : {}),
    },
  })
}
