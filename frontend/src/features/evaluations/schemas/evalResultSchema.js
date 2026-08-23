import { z } from "zod";

export const evalResultSchema = z.object({
  test_case_id: z.coerce.number().positive("Please select a test case"),
  output_text: z
    .string()
    .optional()
    .or(z.literal("")),
  score: z
    .union([
      z.coerce
        .number()
        .min(0, "Score must be at least 0")
        .max(100, "Score must be at most 100"),
      z.literal(""),
      z.null(),
    ])
    .optional(),
  notes: z
    .string()
    .trim()
    .max(2000, "Notes must be 2000 characters or fewer")
    .optional()
    .or(z.literal("")),
});
