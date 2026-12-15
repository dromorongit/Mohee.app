"use client"

import { useRef, useState, FormEvent, useEffect, useImperativeHandle, forwardRef } from "react"
import { useRouter } from "next/navigation"

import { createPost, type CreatePostState } from "@/app/posts/actions"
import { Avatar } from "@/components/avatar"

const MAX_TEXT_LENGTH = 1000
const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp"

type ComposerHandle = {
  focus: () => void
}

const PostComposer = forwardRef<ComposerHandle, unknown>(function PostComposer(_props, ref) {
  const formRef = useRef<HTMLFormElement>(null)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const [isPending, setIsPending] = useState(false)
  const [state, setState] = useState<CreatePostState | null>(null)
  const [text, setText] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState("")
  const router = useRouter()

  useImperativeHandle(ref, () => ({
    focus: () => {
      textRef.current?.focus()
    },
  }))

  useEffect(() => {
    const focus = () => {
      textRef.current?.focus()
    }
    ;(globalThis as { __focusComposer?: () => void }).__focusComposer = focus
    return () => {
      const global = globalThis as { __focusComposer?: () => void }
      if (global.__focusComposer === focus) {
        global.__focusComposer = undefined
      }
    }
  }, [])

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
          <div className="rounded-full border border-ink/20 bg-background px-3 py-2">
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
          </div>
          {imageError && (
            <p className="text-xs text-error" role="alert">{imageError}</p>
          )}
          {showCounter && (
            <p className="text-xs opacity-75 text-right">{remaining}/{MAX_TEXT_LENGTH}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isPending || text.length === 0}
          aria-label="Send"
          className="min-h-[40px] min-w-[40px] rounded-full bg-orange-deep text-ink flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-deep active:bg-orange-deep/90 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <span className="sr-only">Posting…</span>
          ) : (
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ink"
              aria-hidden="true"
            >
              <path d="M5 5l12 7-12 7z" />
            </svg>
          )}
        </button>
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

      <div className="flex">
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            const input = document.getElementById("composer-image") as HTMLInputElement | null
            input?.click()
          }}
          className="flex-1 flex flex-col items-center gap-1 px-2 py-2 text-xs font-semibold text-orange hover:text-orange/90 disabled:opacity-60 disabled:cursor-not-allowed"
          aria-label="Add photo"
        >
          <svg
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-orange"
            aria-hidden="true"
          >
            <rect width="18" height="18" x="1" y="1" rx="2" ry="2" />
            <circle cx="8" cy="9" r="3" />
          </svg>
          <span>Photo</span>
        </button>
        <input
          id="composer-image"
          name="image"
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          className="hidden"
          onChange={handleImageChange}
        />
        <button
          type="button"
          disabled={isPending}
          className="flex-1 flex flex-col items-center gap-1 px-2 py-2 border-l border-ink/10 text-xs font-semibold text-sky disabled:opacity-60 disabled:cursor-not-allowed"
          aria-label="Add video"
        >
          <svg
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-sky"
            aria-hidden="true"
          >
            <polygon points="5 3 19 12 5 21" />
          </svg>
          <span>Video</span>
        </button>
        <button
          type="button"
          disabled={isPending}
          className="flex-1 flex flex-col items-center gap-1 px-2 py-2 border-l border-ink/10 text-xs font-semibold text-peach disabled:opacity-60 disabled:cursor-not-allowed"
          aria-label="Add feeling"
        >
          <svg
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-peach"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="7" />
            <path d="M6.5 6.5l.5.5M9.5 6.5l-.5.5M6.5 9.5l.5-.5M9.5 9.5l-.5-.5" />
          </svg>
          <span>Feeling</span>
        </button>
      </div>

      {state?.formErrors?.length && (
        <p className="text-sm text-error text-center" role="alert">
          {state.formErrors[0]}
        </p>
      )}
    </form>
  )
})

export { PostComposer }
