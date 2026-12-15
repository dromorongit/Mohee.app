"use client"

import { useState } from "react"

import { FaCheck, FaShare } from "react-icons/fa"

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
        <FaCheck size={16} className="text-ink" aria-hidden="true" />
      ) : (
        <FaShare size={16} className="text-ink" aria-hidden="true" />
      )}
    </button>
  )
}
