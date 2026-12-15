"use client"

import { useCallback, useRef, useState } from "react"
import { useRouter } from "next/navigation"

const MAX_CLIENT_DIMENSION = 1024

type CoverUploaderProps = {
  imageUrl?: string | null
  isOwn?: boolean
}

export function CoverUploader({ imageUrl, isOwn = false }: CoverUploaderProps) {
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
      router.refresh()
    },
    [router, revokePreviewUrl],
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

      const response = await fetch("/api/upload/cover", {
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
      const response = await fetch("/api/upload/cover", {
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
      router.refresh()
    } catch {
      setError("Couldn't remove your photo. Try again.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="relative w-full h-[220px] rounded-2xl overflow-hidden">
      {preview || currentUrl ? (
        <img
          src={preview || currentUrl}
          alt="Cover photo"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-orange via-orange/90 to-peach" />
      )}

      {isOwn && (
        <div className="absolute right-2 top-2 flex flex-col gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className={`min-h-[40px] min-w-[40px] rounded-full border border-ink/20 bg-background text-ink text-sm font-semibold flex items-center justify-center px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed ${isUploading ? "opacity-70 cursor-wait" : ""}`}
            aria-label={currentUrl ? "Change cover photo" : "Add cover photo"}
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ink"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4" />
              <path d="M14 2v6h6" />
            </svg>
          </button>
          {currentUrl && (
            <button
              type="button"
              disabled={isUploading}
              onClick={handleRemove}
              className="min-h-[40px] min-w-[40px] rounded-full border border-ink/20 bg-background text-ink text-xs font-semibold flex items-center justify-center px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed"
              aria-label="Remove cover photo"
            >
              ×
            </button>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        id="cover-upload"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />

      {isUploading && (
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs opacity-90 bg-black/70 text-white px-2 py-1 rounded-full">
          Uploading…
        </span>
      )}
      {error && (
        <p
          className="absolute bottom-2 left-4 right-4 text-xs text-error text-center bg-black/70 text-white px-2 py-1 rounded"
          role="alert"
        >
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
