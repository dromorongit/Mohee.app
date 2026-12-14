import { getOptionalUser } from "@/server/require-user"
import { redirect } from "next/navigation"
import Image from "next/image"

import PageShell from "@/components/page-shell"
import { PrimaryButton } from "@/components/primary-button"
import { SecondaryButton } from "@/components/secondary-button"
import { BRAND_NAME, BRAND_TAGLINE, BRAND_MEANING, BRAND_LOGO_SRC } from "@/lib/brand"

export const metadata = {
  title: BRAND_NAME,
  description: "A welcoming place for students and creators.",
}

export default async function Home() {
  const user = await getOptionalUser()
  if (user) {
    redirect("/home")
  }

  return (
    <PageShell>
      <div className="flex flex-col items-center gap-6 text-center">
        <Image
          src={BRAND_LOGO_SRC}
          alt={`${BRAND_NAME} logo`}
          width={120}
          height={120}
          priority
          className="rounded-full"
        />
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-4xl font-bold tracking-tight">{BRAND_NAME}</h1>
          <p className="text-lg opacity-90">{BRAND_TAGLINE}</p>
        </div>
        <p className="text-sm opacity-80 max-w-xs">
          A friendly place for students and creators to share what they make.
        </p>
        <p className="text-xs opacity-50">
          {BRAND_MEANING}
        </p>
        <div className="flex flex-col w-full gap-4">
          <a href="/register" className="w-full">
            <PrimaryButton>Join {BRAND_NAME}</PrimaryButton>
          </a>
          <a href="/login" className="w-full">
            <SecondaryButton>Log in</SecondaryButton>
          </a>
        </div>
        <p className="text-xs opacity-60 mt-8">
          <a href="/terms" className="underline underline-offset-4">Terms</a>{" "}
          <a href="/guidelines" className="underline underline-offset-4">Community Guidelines</a>{" "}
          <a href="/privacy" className="underline underline-offset-4">Privacy</a>
        </p>
      </div>
    </PageShell>
  );
}
