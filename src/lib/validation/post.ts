import { z } from "zod"

export const postCreationSchema = z.object({
  text: z
    .preprocess(
      (value: unknown): string => {
        if (typeof value !== "string") return ""
        return value.trim()
      },
      z.string().min(1, "Post text is required.").max(1000, "Post text must be at most 1000 characters."),
    ),
})

export type PostCreationInput = z.infer<typeof postCreationSchema>
