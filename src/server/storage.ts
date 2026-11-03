import type { AwsCredentialIdentity } from "@aws-sdk/types"
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

const REQUIRED_VARS = [
  "STORAGE_ENDPOINT",
  "STORAGE_BUCKET",
  "STORAGE_ACCESS_KEY",
  "STORAGE_SECRET_KEY",
]

type StorageConfig = {
  bucket: string
  client: S3Client
}

let cachedConfig: StorageConfig | null = null

function getStorageConfig(): StorageConfig {
  if (cachedConfig) {
    return cachedConfig
  }

  const missing = REQUIRED_VARS.filter((name) => !process.env[name]?.trim())
  if (missing.length > 0) {
    throw new Error(`Incomplete storage configuration: set ${missing.join(", ")}.`)
  }

  const client = new S3Client({
    endpoint: process.env.STORAGE_ENDPOINT!,
    region: process.env.STORAGE_REGION ?? "auto",
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY!,
      secretAccessKey: process.env.STORAGE_SECRET_KEY!,
    } as AwsCredentialIdentity,
    forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE === "true",
  })

  cachedConfig = {
    bucket: process.env.STORAGE_BUCKET!,
    client,
  }

  return cachedConfig
}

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
  const { bucket, client } = getStorageConfig()
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )
}

export async function getObject(key: string): Promise<StorageObject> {
  const { bucket, client } = getStorageConfig()
  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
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
  const { bucket, client } = getStorageConfig()
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    }),
  )
}
