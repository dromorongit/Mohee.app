"use client"

import { useRef, useState, FormEvent, useEffect } from "react"
import { useRouter } from "next/navigation"

import { createPost, type CreatePostState } from "@/app/posts/actions"
import { Avatar } from "@/components/avatar"
import { PrimaryButton } from "@/components/primary-button"

const MAX_TEXT_LENGTH = 1000
const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp"

export function PostComposer() {
  const formRef = useRef<HTMLFormElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const [isPending, setIsPending] = useState(false)
  const [state, setState] = useState<CreatePostState | null>(null)
  const [text, setText] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const textarea = textRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [text])

  const autoGrow = () => {
    const textarea = textRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    textarea.style.height = `${textarea.scrollHeight}px`
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setImageError("")
    setState(null)

    if (imageFile && imageFile.size > MAX_CLIENT_FILE_BYTES) {
      setImageError("That file is too large. Try a smaller photo.")
      return
    }

    const formData = new FormData(event.currentTarget)
    formData.set("text", text)
    if (imageFile) formData.set("image", imageFile)

    setIsPending(true)
    const result = await createPost(null, formData)
    setIsPending(false)
    setState(result)

    if (result?.success) {
      setText("")
      setImageFile(null)
      setImageError("")
      formRef.current?.reset()
      if (textRef.current) textRef.current.style.height = "auto"
      router.refresh()
    }
  }

  const remaining = MAX_TEXT_LENGTH - text.length
  const hasImage = Boolean(imageFile)
  const showCounter = text.length > 900

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setImageFile(file)
    setImageError("")
    if (file && file.size > MAX_CLIENT_FILE_BYTES) {
      setImageError("That file is too large. Try a smaller photo.")
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImageError("")
    const input = document.getElementById("composer-image") as HTMLInputElement | null
    if (input) input.value = ""
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="w-full space-y-3">
      <div className="flex items-start gap-3">
        <Avatar size={32} />
        <div className="flex-1 min-w-0">
          <label
            htmlFor="composer-text"
            className="text-xs font-semibold leading-none opacity-80"
          >
            What&apos;s on your mind?
          </label>
          <textarea
            ref={textRef}
            id="composer-text"
            name="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onFocus={autoGrow}
            onInput={autoGrow}
            maxLength={MAX_TEXT_LENGTH}
            rows={1}
            className="w-full min-h-[44px] resize-none bg-transparent border-none text-ink text-base placeholder:text-ink/40 focus:outline-none focus:ring-0"
            placeholder="What&apos;s on your mind?"
          />
          {imageError && (
            <p className="text-xs text-error" role="alert">{imageError}</p>
          )}
          {showCounter && (
            <p className="text-xs opacity-75 text-right">{remaining}/{MAX_TEXT_LENGTH}</p>
          )}
        </div>
        <PrimaryButton
          type="submit"
          disabled={isPending || text.length === 0}
          style={{ width: "auto" }}
        >
          {isPending ? "Posting…" : "Send"}
        </PrimaryButton>
      </div>

      {hasImage && (
        <div className="flex items-center gap-2">
          <span className="text-sm truncate max-w-[160px]">{imageFile?.name ?? ""}</span>
          <button
            type="button"
            disabled={isPending}
            onClick={removeImage}
            className="text-xs text-error hover:underline disabled:opacity-60"
          >
            Remove
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            const input = document.getElementById("composer-image") as HTMLInputElement | null
            input?.click()
          }}
          className="text-xs font-semibold text-orange hover:text-orange/90 disabled:opacity-60"
        >
          Photo
        </button>
        <input
          id="composer-image"
          name="image"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          className="hidden"
          onChange={handleImageChange}
        />
        {state?.formErrors?.length && (
          <p className="text-sm text-error text-center" role="alert">
            {state.formErrors[0]}
          </p>
        )}
      </div>
    </form>
  )
}
