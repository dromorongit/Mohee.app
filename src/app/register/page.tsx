import { getOptionalUser } from "@/server/require-user"
import { redirect } from "next/navigation"

import PageShell from "@/components/page-shell"
import RegisterForm from "./register-form"

export const metadata = {
  title: "Create your account",
  description: "Create your Mundie account.",
}

export const dynamic = "force-dynamic"

export default async function RegisterPage() {
  const user = await getOptionalUser()
  if (user) {
    redirect("/home")
  }
  // eslint-disable-next-line react-hooks/purity
  const renderTimestamp = Date.now()
  return (
    <PageShell>
      <RegisterForm renderTimestamp={renderTimestamp} />
    </PageShell>
  );
}
