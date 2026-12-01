"use server"

import { signIn } from "@/server/auth"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"
import { headers } from "next/headers"

import { loginSchema } from "@/lib/validation/auth"
import { clientIP, clearLoginFailures, loginRateLimit } from "@/server/rate-limit"

export type LoginResult = {
  message: string
  error?: boolean
}

const GENERIC_MESSAGE = "Email or password is incorrect."

export async function loginFormAction(
  _prev: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  const headersList = await headers()
  const ip = clientIP(headersList)
  const emailEntry = formData.get("email")
  const emailRaw = typeof emailEntry === "string" ? emailEntry : ""
  const email = emailRaw.trim().toLowerCase()
  const passwordEntry = formData.get("password")
  const passwordRaw = typeof passwordEntry === "string" ? passwordEntry : ""

  const limited = loginRateLimit(ip, email)
  if (!limited.allowed) {
    return { message: limited.message, error: true }
  }

  const parsed = loginSchema.safeParse({ email, password: passwordRaw })
  if (!parsed.success) {
    return { message: GENERIC_MESSAGE, error: true }
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: GENERIC_MESSAGE, error: true }
    }
    throw error
  }

  clearLoginFailures(ip, parsed.data.email)
  redirect("/home")
}
