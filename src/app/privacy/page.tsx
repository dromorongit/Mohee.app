// DRAFT — this page needs review by the owner or a lawyer before wide launch.
// Do not treat the placeholders below as final legal terms.

import PageShell from "@/components/page-shell"

export const metadata = {
  title: "Privacy Policy",
  description: "Mundie Privacy Policy (draft).",
}

export default function PrivacyPage() {
  return (
    <PageShell>
      <div className="flex flex-col gap-4 text-center">
        <p className="text-xs font-semibold text-error uppercase tracking-wider">
          Draft — not final
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-sm opacity-80 max-w-xs">
          This privacy notice is a draft placeholder and must be reviewed by
          the owner or a lawyer before wide launch. Contact: [CONTACT EMAIL].
        </p>

        <h2 className="text-sm font-semibold">What we store</h2>
        <p className="text-sm opacity-80 max-w-xs">
          When you create an account Mundie stores: your email address,
          username, display name, profile photo (if you upload one), and a
          hashed version of your password. Your password is never stored in
          plain text.
        </p>

        <h2 className="text-sm font-semibold">What is shown publicly</h2>
        <p className="text-sm opacity-80 max-w-xs">
          Your email address and admin status are never shown publicly.
          Profile photos are stored privately and served only through the app.
        </p>

        <h2 className="text-sm font-semibold">What we do not do yet</h2>
        <p className="text-sm opacity-80 max-w-xs">
          There is no email verification and no password-reset-by-email flow
          yet. We do not sell or share your personal data with third parties as
          described in this draft; this notice will be updated before launch if
          that changes.
        </p>

        <p className="text-xs opacity-60 mt-4">
          Questions: [CONTACT EMAIL]. [COMPANY NAME] and any address are
          placeholders to be completed before launch.
        </p>
      </div>
    </PageShell>
  );
}
