import { randomUUID } from "crypto"

import { deleteObject, putObject } from "@/server/storage"

export function postImageKey(authorId: string): string {
  return `posts/${authorId}/${randomUUID()}.webp`
}

export async function uploadPostImage(
  authorId: string,
  buffer: Buffer,
): Promise<string> {
  const key = postImageKey(authorId)
  await putObject(key, buffer, "image/webp")
  return key
}

export async function deletePostImage(key: string): Promise<void> {
  await deleteObject(key)
}
