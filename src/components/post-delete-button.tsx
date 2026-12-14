"use client"

import { useState } from "react"

import { useRouter } from "next/navigation"

import { deletePost, type DeletePostState } from "@/app/posts/actions"
import { PrimaryButton } from "@/components/primary-button"
import { SecondaryButton } from "@/components/secondary-button"

export function PostDeleteButton({ postId }: { postId: string }) {
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleDelete = async () => {
    setError(null)
    setPending(true)
    const formData = new FormData()
    formData.set("postId", postId)
    const result: DeletePostState | null = await deletePost(null, formData)
    setPending(false)
    if (result?.success) {
      setConfirming(false)
      router.refresh()
    } else {
      setError(result?.formErrors?.[0] ?? "We couldn't delete that post. Try again.")
    }
  }

  if (confirming) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm opacity-80">Delete this post?</p>
        <div className="flex gap-2">
          <PrimaryButton
            type="button"
            disabled={pending}
            onClick={handleDelete}
          >
            {pending ? "Deleting…" : "Delete post"}
          </PrimaryButton>
          <SecondaryButton
            type="button"
            disabled={pending}
            onClick={() => {
              setConfirming(false)
              setError(null)
            }}
          >
            Cancel
          </SecondaryButton>
        </div>
        {error && (
          <p className="text-sm text-error" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <PrimaryButton
      type="button"
      disabled={pending}
      onClick={() => setConfirming(true)}
    >
      {pending ? "Deleting…" : "Delete"}
    </PrimaryButton>
  )
}
