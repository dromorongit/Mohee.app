import PageShell from "@/components/page-shell"
import { PrimaryButton } from "@/components/primary-button"

export default function AuthErrorPage() {
  return (
    <PageShell>
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">
          Something went wrong signing you in
        </h2>
        <p className="opacity-80 max-w-xs">
          Please try again, or create an account if you don’t have one yet.
        </p>
        <a href="/login" className="w-full">
          <PrimaryButton>Log in</PrimaryButton>
        </a>
      </div>
    </PageShell>
  );
}
