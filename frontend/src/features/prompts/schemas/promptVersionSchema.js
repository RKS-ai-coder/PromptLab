import { z } from "zod";

export const promptVersionSchema = z.object({
  content: z
    .string()
    .min(1, "Prompt template content is required"),
  change_notes: z
    .string()
    .trim()
    .max(500, "Change notes must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
});
