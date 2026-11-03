"use client"

import { useCallback, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { Avatar } from "@/components/avatar"

const MAX_CLIENT_DIMENSION = 1024

type AvatarUploaderProps = {
  imageUrl?: string | null
  displayName?: string | null
  username?: string | null
  size?: number
  id?: string
  "aria-labelledby"?: string
  onChange?: (imageUrl: string | null) => void
}

export function AvatarUploader({
  imageUrl,
  displayName,
  username,
  size = 88,
  id,
  "aria-labelledby": ariaLabelledBy,
  onChange,
}: AvatarUploaderProps) {
  const router = useRouter()
  const [currentUrl, setCurrentUrl] = useState(imageUrl ?? "")
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const [preview, setPreview] = useState("")
  const previewUrlRef = useRef<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const revokePreviewUrl = useCallback(() => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
  }, [])

  const handleUploadSuccess = useCallback(
    (nextImageUrl: string) => {
      revokePreviewUrl()
      setCurrentUrl(nextImageUrl)
      setPreview("")
      setError("")
      onChange?.(nextImageUrl)
      router.refresh()
    },
    [onChange, router, revokePreviewUrl],
  )

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError("")
    if (file.size > 5 * 1024 * 1024) {
      setError("That file is too large. Try a smaller photo.")
      return
    }

    setIsUploading(true)

    try {
      revokePreviewUrl()
      const blobUrl = URL.createObjectURL(file)
      previewUrlRef.current = blobUrl
      setPreview(blobUrl)

      const uploadFile = (await downscaleImage(file)) ?? file

      const formData = new FormData()
      formData.append("file", uploadFile)

      const response = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        let message = "Couldn't upload your photo. Try again."
        try {
          const body = (await response.json()) as { error?: string }
          if (body.error) message = body.error
        } catch {
          // Use the default message.
        }
        setError(message)
        return
      }

      const body = (await response.json()) as { imageUrl?: string }
      if (body.imageUrl) {
        handleUploadSuccess(body.imageUrl)
      } else {
        setError("Couldn't upload your photo. Try again.")
      }
    } catch {
      setError("We couldn't use that image. Try a JPEG or PNG.")
    } finally {
      setIsUploading(false)
      ;(event.target as HTMLInputElement).value = ""
    }
  }

  const handleRemove = async () => {
    setError("")
    setIsUploading(true)
    try {
      const response = await fetch("/api/upload/avatar", {
        method: "DELETE",
      })
      if (!response.ok) {
        let message = "Couldn't remove your photo. Try again."
        try {
          const body = (await response.json()) as { error?: string }
          if (body.error) message = body.error
        } catch {
          // Use the default message.
        }
        setError(message)
        setIsUploading(false)
        return
      }
      revokePreviewUrl()
      setCurrentUrl("")
      setPreview("")
      onChange?.(null)
      router.refresh()
    } catch {
      setError("Couldn't remove your photo. Try again.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative inline-block">
        <Avatar
          username={username ?? undefined}
          displayName={displayName ?? undefined}
          size={size}
          imageUrl={preview || currentUrl || undefined}
        />
        <input
          ref={inputRef}
          id={id ?? "avatar-upload"}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-labelledby={ariaLabelledBy}
          onChange={handleChange}
        />
        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className={`min-h-[48px] min-w-[48px] rounded-full border border-ink/20 bg-background text-ink text-base font-semibold flex items-center justify-center px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed ${
            isUploading ? "opacity-70 cursor-wait" : ""
          }`}
        >
          {currentUrl ? "Change photo" : "Add photo"}
        </button>
        {currentUrl && (
          <button
            type="button"
            disabled={isUploading}
            onClick={handleRemove}
            className="min-h-[48px] rounded-full border border-ink/20 bg-background text-ink text-base font-semibold px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Remove photo
          </button>
        )}
      </div>
      {isUploading && <span className="text-xs opacity-70">Uploading…</span>}
      {error && (
        <p className="text-sm text-error text-center" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function downscaleImage(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.src = URL.createObjectURL(file)
    image.onload = () => {
      URL.revokeObjectURL(image.src as string)
      let width = image.naturalWidth
      let height = image.naturalHeight

      if (Math.max(width, height) > MAX_CLIENT_DIMENSION) {
        const scale = MAX_CLIENT_DIMENSION / Math.max(width, height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }

      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext("2d")
      if (!context) {
        resolve(null)
        return
      }

      context.drawImage(image, 0, 0, width, height)

      canvas.toBlob(
        (blob) =>
          resolve(
            blob
              ? new File([blob], "photo.jpg", { type: "image/jpeg" })
              : null,
          ),
        "image/jpeg",
        0.85,
      )
    }
    image.onerror = () => resolve(null)
  })
}
