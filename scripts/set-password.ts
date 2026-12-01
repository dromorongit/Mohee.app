import "dotenv/config"

import { prisma } from "../src/server/db"
import { hashPassword } from "../src/server/password"
import { authSchema } from "../src/lib/validation/auth"
import { askVisible, askHidden } from "./prompt"

async function readCredentials(): Promise<{
  email: string
  password: string
  confirm: string
}> {
  const email = (await askVisible("Email: ")).toLowerCase()
  const password = await askHidden("Password: ")
  const confirm = await askHidden("Confirm password: ")
  return { email, password, confirm }
}

async function main() {
  const { email, password, confirm } = await readCredentials()

  const parsed = authSchema.safeParse({ email, password })
  if (!parsed.success) {
    console.error(parsed.error.issues[0]?.message ?? "Invalid email or password.")
    process.exit(1)
  }

  if (password !== confirm) {
    console.error("Passwords do not match.")
    process.exit(1)
  }

  const normalized = parsed.data.email
  const existing = await prisma.user.findUnique({
    where: { email: normalized },
  })
  if (!existing) {
    console.error(`No account found for email ${normalized}.`)
    process.exit(1)
  }

  const passwordHash = await hashPassword(parsed.data.password)
  await prisma.user.update({
    where: { id: existing.id },
    data: {
      passwordHash,
    },
  })

  await prisma.$disconnect()
  console.log(`OK: password set for ${normalized}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Failed to set password.")
  void prisma.$disconnect()
  process.exit(1)
})
