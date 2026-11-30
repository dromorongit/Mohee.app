import { getOptionalUser } from "@/server/require-user"
import { redirect } from "next/navigation"

import PageShell from "@/components/page-shell"
import LoginForm from "@/components/login-form"

export const metadata = {
  title: "Join Mundie",
  description: "A welcoming place for students and creators.",
}

export default async function JoinPage() {
  const user = await getOptionalUser()
  if (user) {
    redirect("/home")
  }
  return (
    <PageShell>
      <LoginForm
        buttonLabel="Email me a link"
        heading="Join Mundie"
        helperText="Mundie is invite-only for now. Enter the email you were invited with and we’ll send you a link to get started."
        footerLabel="Already have an account?"
        footerLinkLabel="Log in"
        footerHref="/login"
      />
    </PageShell>
  );
}
