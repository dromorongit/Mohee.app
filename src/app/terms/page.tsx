// DRAFT — this page needs review by the owner or a lawyer before wide launch.
// Do not treat the placeholders below as final legal terms.

import PageShell from "@/components/page-shell"

export const metadata = {
  title: "Terms of Service",
  description: "Mundie Terms of Service (draft).",
}

export default function TermsPage() {
  return (
    <PageShell>
      <div className="flex flex-col gap-4 text-center">
        <p className="text-xs font-semibold text-error uppercase tracking-wider">
          Draft — not final
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Terms of Service</h1>
        <p className="text-sm opacity-80 max-w-xs">
          Last updated: [DATE]. Contact: [CONTACT EMAIL].
        </p>
        <p className="text-sm opacity-80 max-w-xs">
          These terms are a draft placeholder and must be reviewed by the owner
          or a lawyer before wide launch.
        </p>

        <h2 className="text-sm font-semibold">1. Eligibility</h2>
        <p className="text-sm opacity-80 max-w-xs">
          You must be at least 13 years old to create an account (or the higher
          minimum age required where you live). By registering you confirm you
          meet that age.
        </p>

        <h2 className="text-sm font-semibold">2. Acceptable use</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Your use of Mundie is governed by these Terms and the Community
          Guidelines at /guidelines. We may suspend or remove accounts that
          breach them.
        </p>

        <h2 className="text-sm font-semibold">3. Content ownership</h2>
        <p className="text-sm opacity-80 max-w-xs">
          You keep ownership of the content you post. By posting it you give
          Mundie a license to host, display, and share it on Mundie as described
          here and in the Privacy Policy at /privacy.
        </p>

        <h2 className="text-sm font-semibold">4. Account suspension</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Mundie may suspend or remove an account at any time, for example if
          the account breaches these Terms or the Community Guidelines.
        </p>

        <h2 className="text-sm font-semibold">5. Removing content</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Mundie may remove any content at any time, without notice. You can
          delete your own posts and your account; deleted content may be removed
          from public view.
        </p>

        <p className="text-xs opacity-60 mt-4">
          Questions: [CONTACT EMAIL]. [COMPANY NAME] and any address are
          placeholders to be completed before launch.
        </p>
      </div>
    </PageShell>
  );
}
