import { auth } from "@/server/auth"
import { getObject } from "@/server/storage"
import { Readable } from "stream"

const ALLOWED_PREFIXES = ["avatars/", "covers/"]

function isInvalidKey(key: string): boolean {
  if (!ALLOWED_PREFIXES.some((prefix) => key.startsWith(prefix))) return true
  if (key.includes("..")) return true
  if (key.split("/").some((segment) => segment === "")) return true
  return false
}

function isNotFoundError(error: unknown): boolean {
  if (error === null || error === undefined) return false
  const maybe = error as { code?: string; name?: string; $metadata?: { httpStatusCode?: number } }
  if (maybe.code === "NoSuchKey") return true
  if (maybe.name === "NoSuchKey") return true
  return maybe.$metadata?.httpStatusCode === 404
}

export const runtime = "nodejs"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string[] }> },
): Promise<Response> {
  const session = await auth()
  if (!session?.user) {
    return new Response(null, { status: 401 })
  }

  const { key: segments } = await params
  const key = segments.join("/")

  if (isInvalidKey(key)) {
    return new Response(null, { status: 404 })
  }

  let body: ReadableStream
  let contentType = "application/octet-stream"
  let contentLength = 0

  try {
    const object = await getObject(key)
    body = Readable.toWeb(object.body as unknown as Readable) as unknown as ReadableStream
    contentType = object.contentType
    contentLength = object.contentLength
  } catch (error) {
    if (isNotFoundError(error)) {
      return new Response(null, { status: 404 })
    }
    console.error("Failed to fetch image:", error instanceof Error ? error.message : String(error))
    return new Response(null, { status: 500 })
  }

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(contentLength > 0 ? { "Content-Length": String(contentLength) } : {}),
    },
  })
}
