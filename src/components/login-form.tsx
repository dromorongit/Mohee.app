"use client"

import { useActionState, useCallback, useState } from "react"
import Image from "next/image"

import { loginFormAction } from "@/app/login/actions"
import { BRAND_LOGO_SRC } from "@/lib/brand"
import { PrimaryButton } from "@/components/primary-button"

export interface LoginFormProps {
  heading: string
  helperText: string
  buttonLabel: string
  footerLabel: string
  footerLinkLabel: string
  footerHref: string
}

export default function LoginForm({
  heading,
  helperText,
  buttonLabel,
  footerLabel,
  footerLinkLabel,
  footerHref,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginFormAction, {
    message: "",
    error: false,
  })
  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((current) => !current)
  }, [])

  return (
    <form action={formAction} className="w-full space-y-4">
      <Image
        src={BRAND_LOGO_SRC}
        alt="Mundie logo"
        width={72}
        height={72}
        className="mx-auto rounded-full"
        priority
      />
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-2xl font-bold tracking-tight">{heading}</h2>
        <p className="opacity-80 max-w-xs">{helperText}</p>
      </div>

      <div className="flex flex-col w-full gap-2">
        <label htmlFor="email" className="text-sm font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          autoFocus
          aria-describedby="email-helper email-error"
          className="w-full min-h-[48px] rounded-full border border-ink/20 bg-background text-ink px-4 text-base placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-orange"
          placeholder="you@example.com"
          required
        />
        <p id="email-helper" className="text-xs opacity-60">
          We’ll use this to sign you in.
        </p>
        {state.error && (
          <p id="email-error" className="text-sm text-error">
            {state.message}
          </p>
        )}
      </div>

      <div className="flex flex-col w-full gap-2">
        <label htmlFor="password" className="text-sm font-semibold">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-describedby="password-error"
            className="w-full min-h-[48px] rounded-full border border-ink/20 bg-background text-ink px-4 text-base placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-orange pr-16"
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            onClick={togglePasswordVisibility}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-full border-none bg-transparent text-ink text-sm font-semibold opacity-60 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-orange"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {state.error && (
          <p id="password-error" className="text-sm text-error">
            {state.message}
          </p>
        )}
      </div>

      <PrimaryButton type="submit" disabled={isPending}>
        {isPending ? "Signing in…" : buttonLabel}
      </PrimaryButton>

      <p className="text-sm opacity-80 text-center">
        {footerLabel}{" "}
        <a
          href={footerHref}
          className="text-orange font-semibold underline underline-offset-4 hover:text-orange-deep"
        >
          {footerLinkLabel}
        </a>
      </p>
    </form>
  );
}
