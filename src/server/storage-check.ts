import { randomUUID } from "crypto"

import "dotenv/config"

import { deleteObject, getObject, putObject } from "./storage"

async function main(): Promise<void> {
  const key = `storage-check/${randomUUID()}.bin`
  const body = Buffer.from("storage-check-ok")

  await putObject(key, body, "application/octet-stream")

  const object = await getObject(key)
  const chunks: Buffer[] = []
  for await (const chunk of object.body as unknown as AsyncIterable<Buffer | string>) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string))
  }
  const content = Buffer.concat(chunks).toString("utf-8")
  if (content !== "storage-check-ok") {
    throw new Error("storage check: read-back content did not match")
  }

  await deleteObject(key)

  console.log("OK")
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`storage check failed: ${message}`)
  process.exit(1)
})
