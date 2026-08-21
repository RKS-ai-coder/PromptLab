import { z } from "zod";

export const criterionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Criterion name is required")
    .max(100, "Name must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required"),
  weight: z.coerce
    .number()
    .min(1, "Weight must be at least 1%")
    .max(100, "Weight cannot exceed 100%"),
  max_score: z.coerce
    .number()
    .min(1, "Max score must be at least 1")
    .default(10),
});
