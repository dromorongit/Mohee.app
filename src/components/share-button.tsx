"use client"

import { useState } from "react"

export function ShareButton() {
  const [copied, setCopied] = useState(false)
  const [url] = useState(() => {
    if (typeof window !== "undefined") {
      return window.location.href
    }
    return ""
  })

  const handleShare = async () => {
    if (!url) return
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Mundie",
          text: "Check out this profile on Mundie.",
          url,
        })
        return
      } catch {
        // User cancelled or sharing is not available; fall back to copy.
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={!url}
      aria-label="Share profile"
      className="min-h-[40px] min-w-[40px] rounded-full border border-ink/20 bg-background text-ink flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {copied ? (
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
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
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
          <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81a2 2 0 0 0 2-2c0-1.11-.89-2-2-2a2 2 0 0 0-2 2c0 .24.04.47.09.7L8.04 9.81c.71-.3 1.5-.5 2.3-.5h6c1.1 0 2 .9 2 2v6c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2v-6c0-.24.04-.47.09-.7z" />
        </svg>
      )}
    </button>
  )
}
