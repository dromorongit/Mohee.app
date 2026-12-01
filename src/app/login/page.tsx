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
        heading="Welcome back"
        helperText="Enter your email and password to sign in."
        buttonLabel="Log in"
        footerLabel="New to Mundie?"
        footerLinkLabel="Create an account"
        footerHref="/register"
      />
    </PageShell>
  );
}
