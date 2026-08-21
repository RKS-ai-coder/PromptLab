import { z } from "zod";

export const promptSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Prompt title is required")
    .max(100, "Prompt title must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer")
    .optional()
    .or(z.literal("")),
});
