"use server"

import { signIn } from "@/server/auth"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"

import { prisma } from "@/server/db"
import { hashPassword } from "@/server/password"
import { authSchema } from "@/lib/validation/auth"
import { TERMS_VERSION } from "@/lib/config"
import {
  clientIP,
  recordSignupAttempt,
  signupRateLimit,
} from "@/server/rate-limit"

export type RegisterResult = {
  message: string
  error?: boolean
  fieldErrors?: { email?: string[]; password?: string[]; terms?: string[] }
}

const ALREADY_EXISTS_MESSAGE =
  "We couldn't create your account with that email. If you already have an account, try logging in."

const CLOSED_MESSAGE =
  "Sign-ups are closed for now. Please check back soon."

const TERMS_REQUIRED_MESSAGE =
  "You must agree to the Terms, Community Guidelines and Privacy Policy before creating an account."

const HONEYPOT_FIELD = "website"
const TIMESTAMP_FIELD = "timestamp"
const MIN_AGE_MS = 2000

export async function registerFormAction(
  _prev: RegisterResult | null,
  formData: FormData,
): Promise<RegisterResult> {
  const headersList = await headers()
  const ip = clientIP(headersList)

  const emailEntry = formData.get("email")
  const emailRaw = typeof emailEntry === "string" ? emailEntry : ""
  const passwordEntry = formData.get("password")
  const passwordRaw = typeof passwordEntry === "string" ? passwordEntry : ""
  const honeypotEntry = formData.get(HONEYPOT_FIELD)
  const honeypot = typeof honeypotEntry === "string" ? honeypotEntry : ""
  const timestampEntry = formData.get(TIMESTAMP_FIELD)
  const timestampRaw =
    typeof timestampEntry === "string" ? timestampEntry : ""
  const timestamp = Number(timestampRaw)

  if (honeypot.length > 0) {
    return { message: ALREADY_EXISTS_MESSAGE, error: true }
  }

  if (
    timestampRaw === "" ||
    !Number.isFinite(timestamp) ||
    timestamp > Date.now() ||
    Date.now() - timestamp < MIN_AGE_MS
  ) {
    return { message: ALREADY_EXISTS_MESSAGE, error: true }
  }

  if (process.env.REGISTRATION_OPEN === "false") {
    return { message: CLOSED_MESSAGE, error: true }
  }

  const termsEntry = formData.get("terms")
  const termsAccepted = termsEntry === "on"
  if (!termsAccepted) {
    return {
      message: "",
      error: true,
      fieldErrors: { terms: [TERMS_REQUIRED_MESSAGE] },
    }
  }

  const parsed = authSchema.safeParse({
    email: emailRaw,
    password: passwordRaw,
  })
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors
    const firstMessage =
      fieldErrors.email?.[0] ??
      fieldErrors.password?.[0] ??
      ALREADY_EXISTS_MESSAGE
    return {
      message: firstMessage,
      error: true,
      fieldErrors,
    }
  }

  const signup = signupRateLimit(ip)
  if (!signup.allowed) {
    return { message: signup.message, error: true }
  }
  recordSignupAttempt(ip)

  const normalized = parsed.data.email
  try {
    await prisma.user.create({
      data: {
        email: normalized,
        passwordHash: await hashPassword(parsed.data.password),
        isAdmin: false,
        onboardingCompleted: false,
        termsAcceptedAt: new Date(),
        termsVersion: TERMS_VERSION,
      },
    })
  } catch (error) {
    const prismaError = error as { code?: string }
    if (prismaError?.code === "P2002") {
      return { message: ALREADY_EXISTS_MESSAGE, error: true }
    }
    throw error
  }

  try {
    await signIn("credentials", {
      email: normalized,
      password: parsed.data.password,
      redirect: false,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login")
    }
    throw error
  }

  redirect("/onboarding")
}
