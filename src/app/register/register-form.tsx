"use client"

import { useActionState, useCallback, useState } from "react"
import Image from "next/image"

import { registerFormAction } from "./actions"
import { BRAND_LOGO_SRC } from "@/lib/brand"
import { MIN_AGE } from "@/lib/config"
import { PrimaryButton } from "@/components/primary-button"

const HONEYPOT_FIELD = "website"
const TIMESTAMP_FIELD = "timestamp"

export default function RegisterForm({
  renderTimestamp,
}: {
  renderTimestamp: number
}) {
  const [state, formAction, isPending] = useActionState(registerFormAction, {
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
        <h2 className="text-2xl font-bold tracking-tight">Create your account</h2>
        <p className="opacity-80 max-w-xs">
          Join Mundie to share what you make.
        </p>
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
          inputMode="email"
          autoFocus
          aria-describedby="email-helper email-error"
          className="w-full min-h-[48px] rounded-full border border-ink/20 bg-background text-ink px-4 text-base placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-orange"
          placeholder="you@example.com"
          required
        />
        <p id="email-helper" className="text-xs opacity-60">
          We’ll use this email to sign you in.
        </p>
        {state.error && (state.fieldErrors?.email?.[0] || state.message) && (
          <p id="email-error" className="text-sm text-error">
            {state.fieldErrors?.email?.[0] ?? state.message}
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
            autoComplete="new-password"
            autoCapitalize="none"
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
        {state.error && (state.fieldErrors?.password?.[0] || state.message) && (
          <p id="password-error" className="text-sm text-error">
            {state.fieldErrors?.password?.[0] ?? state.message}
          </p>
        )}
      </div>

      <div className="flex flex-col w-full gap-2">
        <label className="flex items-start gap-2 text-sm leading-6">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            value="on"
            required
            className="mt-0.5 shrink-0 h-4 w-4 rounded border border-ink/20 bg-background text-orange focus:ring-orange"
            aria-required="true"
          />
          <span className="leading-none">
            I am at least {MIN_AGE} years old and I agree to the{" "}
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange font-semibold underline underline-offset-4 hover:text-orange-deep"
            >
              Terms
            </a>{" "}
            <a
              href="/guidelines"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange font-semibold underline underline-offset-4 hover:text-orange-deep"
            >
              Community Guidelines
            </a>{" "}
            and{" "}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange font-semibold underline underline-offset-4 hover:text-orange-deep"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>
        {state.error && state.fieldErrors?.terms && (
          <p id="terms-error" className="text-sm text-error" role="alert">
            {state.fieldErrors.terms[0]}
          </p>
        )}
      </div>

      {/* Honeypot: left off-screen for humans, never filled in by real users. */}
      <input
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="fixed left-[-9999px]"
      />
      <input name={TIMESTAMP_FIELD} type="hidden" defaultValue={String(renderTimestamp)} />

      <PrimaryButton type="submit" disabled={isPending}>
        {isPending ? "Creating…" : "Create account"}
      </PrimaryButton>

      <p className="text-sm opacity-80 text-center">
        Already have an account?{" "}
        <a
          href="/login"
          className="text-orange font-semibold underline underline-offset-4 hover:text-orange-deep"
        >
          Log in
        </a>
      </p>
    </form>
  );
}
