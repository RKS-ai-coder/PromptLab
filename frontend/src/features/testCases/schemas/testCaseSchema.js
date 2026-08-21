import { z } from "zod";

export const testCaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Test case title is required")
    .max(100, "Test case title must be 100 characters or fewer"),
  input_text: z
    .string()
    .min(1, "Input text / prompt dataset input is required"),
  expected_notes: z
    .string()
    .trim()
    .max(2000, "Expected notes must be 2000 characters or fewer")
    .optional()
    .or(z.literal("")),
});
