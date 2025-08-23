import { z } from "zod";

export const composePostSchema = z.object({
  text: z
    .string({ required_error: "Text is required" })
    .trim()
    .min(1, "Text is required")
    .max(280, "Must be 280 characters or fewer"),
});

export type ComposePostInput = z.infer<typeof composePostSchema>;

export const magicLinkSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email"),
});

export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
