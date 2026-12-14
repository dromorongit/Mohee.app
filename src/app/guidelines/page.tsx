// DRAFT — this page needs review by the owner or a lawyer before wide launch.
// Do not treat the placeholders below as final legal terms.

import PageShell from "@/components/page-shell"

export const metadata = {
  title: "Community Guidelines",
  description: "Mundie Community Guidelines (draft).",
}

export default function GuidelinesPage() {
  return (
    <PageShell>
      <div className="flex flex-col gap-4 text-center">
        <p className="text-xs font-semibold text-error uppercase tracking-wider">
          Draft — not final
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Community Guidelines</h1>
        <p className="text-sm opacity-80 max-w-xs">
          These guidelines are a draft placeholder and must be reviewed by the
          owner or a lawyer before wide launch. Contact: [CONTACT EMAIL].
        </p>

        <h2 className="text-sm font-semibold">Be respectful</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Treat everyone with respect. No bullying, harassment, or hateful
          content directed at other people.
        </p>

        <h2 className="text-sm font-semibold">No sexual content</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Do not post sexual content or nudity.
        </p>

        <h2 className="text-sm font-semibold">Protect privacy</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Do not share other people&apos;s private information (such as phone
          numbers, addresses, or private photos) without their consent.
        </p>

        <h2 className="text-sm font-semibold">No impersonation</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Do not pretend to be someone else. Use your own name or display name.
        </p>

        <h2 className="text-sm font-semibold">No spam</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Do not post repetitive or unwanted promotional content.
        </p>

        <h2 className="text-sm font-semibold">How to report</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Report content or accounts that break these rules to
          [CONTACT EMAIL]. Reports are reviewed by Mundie.
        </p>

        <h2 className="text-sm font-semibold">Suspension</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Accounts that break these guidelines or the Terms at /terms may be
          suspended or removed.
        </p>
      </div>
    </PageShell>
  );
}
