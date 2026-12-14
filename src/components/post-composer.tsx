"use client"

import { useRef, useState, FormEvent } from "react"
import { useRouter } from "next/navigation"

import { createPost, type CreatePostState } from "@/app/posts/actions"
import { PrimaryButton } from "@/components/primary-button"

const MAX_TEXT_LENGTH = 1000
const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp"

export function PostComposer() {
  const [isPending, setIsPending] = useState(false)
  const [state, setState] = useState<CreatePostState | null>(null)
  const [text, setText] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState("")
  const formRef = useRef<HTMLFormElement>(null)
  const router = useRouter()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setImageError("")
    setState(null)

    if (imageFile && imageFile.size > MAX_CLIENT_FILE_BYTES) {
      setImageError("That file is too large. Try a smaller photo.")
      setIsPending(false)
      return
    }

    const formData = new FormData(event.currentTarget)
    formData.set("text", text)
    if (imageFile) {
      formData.set("image", imageFile)
    }

    setIsPending(true)
    const result = await createPost(null, formData)
    setIsPending(false)
    setState(result)

    if (result?.success) {
      setText("")
      setImageFile(null)
      setImageError("")
      formRef.current?.reset()
      router.refresh()
    }
  }

  const remaining = MAX_TEXT_LENGTH - text.length
  const hasImage = Boolean(imageFile)

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="w-full space-y-4">
      <h2 className="text-sm font-semibold">New post</h2>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="post-text"
          id="post-text-label"
          className="text-sm font-semibold leading-none"
        >
          What&apos;s happening?
        </label>
        <textarea
          id="post-text"
          name="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_TEXT_LENGTH}
          aria-labelledby="post-text-label"
          aria-describedby={
            state?.fieldErrors?.text ? "post-text-error" : undefined
          }
          className="w-full min-h-[96px] rounded-full border border-ink/20 bg-background text-ink px-4 text-base placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-orange"
          placeholder="Share something with your school..."
        />
        {state?.fieldErrors?.text && (
          <p id="post-text-error" className="text-sm text-error" role="alert">
            {state.fieldErrors.text[0]}
          </p>
        )}
        <div className="flex justify-end">
          <p className="text-xs opacity-75">{remaining}/{MAX_TEXT_LENGTH}</p>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="post-image"
          id="post-image-label"
          className="text-sm font-semibold leading-none"
        >
          Add a photo
        </label>
        <input
          id="post-image"
          name="image"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null
            setImageFile(file)
            setImageError("")
            if (file && file.size > MAX_CLIENT_FILE_BYTES) {
              setImageError("That file is too large. Try a smaller photo.")
            }
          }}
          className="hidden"
        />
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            const input = document.getElementById(
              "post-image",
            ) as HTMLInputElement | null
            input?.click()
          }}
          className={`min-h-[48px] rounded-full border border-ink/20 bg-background text-ink text-base font-semibold flex items-center justify-center px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed ${isPending ? "opacity-70 cursor-wait" : ""}`}
        >
          {hasImage ? "Change photo" : "Add photo"}
        </button>
        {hasImage && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setImageFile(null)
              setImageError("")
              const input = document.getElementById(
                "post-image",
              ) as HTMLInputElement | null
              if (input) input.value = ""
            }}
            className="min-h-[48px] rounded-full border border-ink/20 bg-background text-ink text-base font-semibold px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Remove photo
          </button>
        )}
        {imageError && (
          <p className="text-sm text-error text-center" role="alert">
            {imageError}
          </p>
        )}
      </div>

      {state?.formErrors?.length && (
        <p className="text-sm text-error text-center" role="alert">
          {state.formErrors[0]}
        </p>
      )}

      <PrimaryButton type="submit" disabled={isPending || text.length === 0}>
        {isPending ? "Posting…" : "Post"}
      </PrimaryButton>
    </form>
  )
}
