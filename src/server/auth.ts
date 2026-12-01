import type { DefaultSession, Session } from "next-auth"
import NextAuth, { type NextAuthConfig } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "./db"
import { verifyPassword, verifyAgainstDummy } from "./password"
import { clientIP, loginAllowed, recordLoginFailure } from "./rate-limit"
import { loginSchema } from "@/lib/validation/auth"

declare module "@auth/core/types" {
  interface Session {
    user: ({
      id: string
      email: string
      isAdmin: boolean
      onboardingCompleted: boolean
      username: string | null
      displayName: string | null
    } & DefaultSession["user"]) | null
  }

  interface JWT {
    id?: string
  }
}

export const authConfig: NextAuthConfig = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (
        credentials: Partial<Record<"email" | "password", unknown>> | undefined,
        req: Request,
      ) => {
        const headers =
          req && typeof req === "object" && "headers" in req
            ? (req as { headers?: unknown }).headers
            : undefined
        const ip = clientIP(headers)

        const emailRaw =
          credentials && typeof credentials.email === "string"
            ? credentials.email
            : ""
        const password =
          credentials && typeof credentials.password === "string"
            ? credentials.password
            : ""
        const email = emailRaw.trim().toLowerCase()

        const parsed = loginSchema.safeParse({ email, password })
        if (!parsed.success) {
          return null
        }

        if (!loginAllowed(ip, email)) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email },
        })
        if (!user || !user.isActive || !user.passwordHash) {
          await verifyAgainstDummy(password)
          recordLoginFailure(ip, email)
          return null
        }

        const valid = await verifyPassword(password, user.passwordHash)
        if (!valid) {
          recordLoginFailure(ip, email)
          return null
        }

        return { id: user.id }
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  trustHost: true,
  pages: {
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as { id: string }).id
      }
      return token
    },
    async session({ session, token }) {
      const userId = token?.id
      let dbUser:
        | {
            id: string
            email: string
            isActive: boolean
            isAdmin: boolean
            onboardingCompleted: boolean
            username: string | null
            displayName: string | null
          }
        | null = null

      if (typeof userId === "string") {
        try {
          dbUser = await prisma.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              email: true,
              isActive: true,
              isAdmin: true,
              onboardingCompleted: true,
              username: true,
              displayName: true,
            },
          })
        } catch {
          dbUser = null
        }
      }

      if (!dbUser || !dbUser.isActive) {
        return { ...session, user: null } as unknown as Session
      }

      session.user = {
        id: dbUser.id,
        email: dbUser.email,
        isAdmin: dbUser.isAdmin,
        onboardingCompleted: dbUser.onboardingCompleted,
        username: dbUser.username,
        displayName: dbUser.displayName ?? null,
      } as never
      return session
    },
  },
}

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
