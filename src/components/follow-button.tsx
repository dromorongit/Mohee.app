"use client"

import { useActionState } from "react"

import { followUser, unfollowUser, type FollowState } from "@/app/follows/actions"

export function FollowButton({
  targetUserId,
  following,
}: {
  targetUserId: string
  following: boolean
}) {
  const [state, formAction, isPending] = useActionState(
    async (_prev: FollowState | null, formData: FormData): Promise<FollowState> => {
      formData.set("targetUserId", targetUserId)
      return following
        ? unfollowUser(_prev, formData)
        : followUser(_prev, formData)
    },
    null,
  )

  const isFollowing = state?.success ? Boolean(state.following) : following
  const error = state?.formErrors?.[0]

  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={() => {
          void formAction(new FormData())
        }}
        disabled={isPending}
        className="min-w-[88px] min-h-[40px] px-3 text-xs font-semibold rounded-full border border-orange bg-transparent text-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isFollowing ? "Unfollow" : "Follow"}
      </button>
      {error && <p className="text-[10px] text-error">{error}</p>}
    </div>
  )
}
