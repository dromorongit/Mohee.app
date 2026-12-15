import { notFound } from "next/navigation"

import { requireOnboardedUser } from "@/server/require-onboarded-user"

import PageShell from "@/components/page-shell"

export default async function NotificationsPage() {
  const user = await requireOnboardedUser()
  if (!user) {
    notFound()
  }

  return (
    <PageShell>
      <div className="flex flex-col items-center gap-3 text-center py-8">
        <svg
          width="32"
          height="32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink opacity-50"
          aria-hidden="true"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <h1 className="text-xl font-bold tracking-tight">Notifications</h1>
        <p className="text-sm opacity-70">Coming soon</p>
        <p className="text-xs opacity-60 max-w-xs">
          Notifications are not available yet.
        </p>
      </div>
    </PageShell>
  )
}
