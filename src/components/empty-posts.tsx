"use client"

export function EmptyPosts({ isOwn }: { isOwn: boolean }) {
  if (!isOwn) {
    return (
      <p className="px-4 text-sm opacity-70 text-center mt-4">
        No posts yet.
      </p>
    )
  }

  return (
    <section className="px-4 py-6 text-center">
      <div className="mx-auto mb-4">
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <rect x="6" y="16" width="52" height="36" rx="8" fill="#FDE8CE" stroke="#FF8A1F" strokeWidth="2" />
          <circle cx="22" cy="34" r="8" fill="#FF8A1F" />
          <rect x="36" y="24" width="20" height="4" rx="2" fill="#FFC99E" />
          <rect x="36" y="32" width="30" height="4" rx="2" fill="#FFC99E" />
          <rect x="36" y="40" width="16" height="4" rx="2" fill="#FFC99E" />
        </svg>
      </div>
      <h3 className="text-base font-semibold">No Posts Yet</h3>
      <p className="text-sm opacity-80 mt-1 max-w-xs mx-auto">
        Share your first post and let the world know what you&apos;re up to!
      </p>
      <button
        type="button"
        onClick={() => {
          ;(globalThis as { __focusComposer?: () => void }).__focusComposer?.()
        }}
        className="mt-5 w-full min-h-[44px] rounded-full bg-orange-deep text-ink font-semibold text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-deep active:bg-orange-deep/90 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        Create First Post
      </button>
    </section>
  )
}
