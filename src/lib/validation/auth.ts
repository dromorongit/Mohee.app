import { z } from "zod"

// 100 most common passwords (compared lowercase)
const COMMON_PASSWORDS = [
  "123456",
  "password",
  "123456789",
  "qwerty",
  "12345678",
  "111111",
  "1234567",
  "abc123",
  "password1",
  "12345",
  "dragon",
  "monkey",
  "letmein",
  "baseball",
  "football",
  "sunshine",
  "iloveyou",
  "princess",
  "admin",
  "welcome",
  "654321",
  "123123",
  "1234567890",
  "qwertyuiop",
  "asdfgh",
  "zxcvbnm",
  "123qwe",
  "666666",
  "777777",
  "trustno1",
  "master",
  "michael",
  "robert",
  "jordan",
  "harley",
  "ronaldo",
  "thomas",
  "hockey",
  "charlie",
  "andrew",
  "matthew",
  "joshua",
  "amanda",
  "summer",
  "tigger",
  "basketball",
  "hello",
  "loveme",
  "000000",
  "123321",
  "112233",
  "flower",
  "12341234",
  "access",
  "shadow",
  "love",
  "lovelyou",
  "batman",
  "whatever",
  "welcome1",
  "ninja",
  "mustang",
  "freedom",
  "superman",
  "12345678901",
  "12345678911",
  "1234567892",
  "1234567893",
  "1234567894",
  "1234567895",
  "1234567896",
  "1234567897",
  "1234567898",
  "1234567899",
  "12345678910",
  "qwerty123",
  "1234567890a",
  "login",
  "admin123",
  "123456789012",
  "1234567890123",
  "12345678901234",
  "123456789012345",
  "1234567890123456",
  "12345678901234567",
  "123456789012345678",
  "1234567890123456789",
  "12345678901234567890",
  "123456789012345678901",
  "1234567890123456789012",
  "12345678901234567890123",
  "123456789012345678901234",
  "1234567890123456789012345",
  "12345678901234567890123456",
  "123456789012345678901234567",
  "1234567890123456789012345678",
  "12345678901234567890123456789",
  "123456789012345678901234567890",
  "1234567890123456789012345678901",
  "12345678901234567890123456789012",
]

const commonPasswordSet = new Set(COMMON_PASSWORDS)

export const emailSchema = z
  .preprocess(
    (value: unknown): string => {
      if (typeof value !== "string") return ""
      return value.trim().toLowerCase()
    },
    z
      .string()
      .min(1, "Enter a valid email address.")
      .max(254, "Email must be at most 254 characters.")
      .email("Enter a valid email address."),
  )

export const passwordSchema = z
  .preprocess(
    (value: unknown): string => {
      if (typeof value !== "string") return ""
      return value
    },
    z
      .string()
      .min(8, "Use at least 8 characters.")
      .refine(
        (value) => Buffer.byteLength(value) <= 72,
        "That password is too long. Use 64 characters or fewer.",
      )
      .refine(
        (value) => !commonPasswordSet.has(value.toLowerCase()),
        "That password is too common. Try something harder to guess.",
      ),
  )

export const authSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
}).refine(
  (data) => data.password !== data.email,
  {
    message: "Your password must not be the same as your email.",
    path: ["password"],
  },
)

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .preprocess(
      (value: unknown): string => {
        if (typeof value !== "string") return ""
        return value
      },
      z.string().min(1, "Enter your password.").refine(
        (value) => Buffer.byteLength(value) <= 72,
        "Password must be at most 72 bytes.",
      ),
    ),
})

export type AuthInput = z.infer<typeof authSchema>
