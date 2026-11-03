import type { AwsCredentialIdentity } from "@aws-sdk/types"
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

const REQUIRED_VARS = [
  "STORAGE_ENDPOINT",
  "STORAGE_BUCKET",
  "STORAGE_ACCESS_KEY",
  "STORAGE_SECRET_KEY",
]

const missing = REQUIRED_VARS.filter((name) => !process.env[name]?.trim())
if (missing.length > 0) {
  throw new Error(`Incomplete storage configuration: set ${missing.join(", ")}.`)
}

export const STORAGE_BUCKET = process.env.STORAGE_BUCKET!

export const s3 = new S3Client({
  endpoint: process.env.STORAGE_ENDPOINT,
  region: process.env.STORAGE_REGION ?? "auto",
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY!,
    secretAccessKey: process.env.STORAGE_SECRET_KEY!,
  } as AwsCredentialIdentity,
  forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE === "true",
})

export type StorageObject = {
  body: NodeJS.ReadableStream
  contentType: string
  contentLength: number
}

export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )
}

export async function getObject(key: string): Promise<StorageObject> {
  const response = await s3.send(
    new GetObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
    }),
  )

  return {
    body: response.Body as unknown as NodeJS.ReadableStream,
    contentType: response.ContentType ?? "application/octet-stream",
    contentLength: Number(response.ContentLength ?? 0),
  }
}

export async function deleteObject(key: string): Promise<void> {
  await s3.send(
    new DeleteObjectCommand({
      Bucket: STORAGE_BUCKET,
      Key: key,
    }),
  )
}
