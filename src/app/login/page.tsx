import { getOptionalUser } from "@/server/require-user"
import { redirect } from "next/navigation"

import PageShell from "@/components/page-shell"
import LoginForm from "@/components/login-form"

export const metadata = {
  title: "Log in to Mundie",
  description: "A welcoming place for students and creators.",
}

export default async function LoginPage() {
  const user = await getOptionalUser()
  if (user) {
    redirect("/home")
  }
  return (
    <PageShell>
      <LoginForm
        buttonLabel="Send me a login link"
        heading="Welcome back"
        helperText="Enter your email and we’ll send you a login link."
        footerLabel="New to Mundie?"
        footerLinkLabel="Join"
        footerHref="/join"
      />
    </PageShell>
  );
}
