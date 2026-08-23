import { z } from "zod";

export const evalRunStatusEnum = z.enum(["draft", "running", "completed", "failed"]);

export const evalRunCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Evaluation run name is required")
    .max(100, "Name must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer")
    .optional()
    .or(z.literal("")),
  prompt_id: z.coerce.number().positive("Please select a prompt"),
  prompt_version_id: z.coerce.number().positive("Please select a prompt version"),
  rubric_id: z.union([
    z.coerce.number().positive("Please select an evaluation rubric"),
    z.literal(""),
    z.null(),
  ]).optional(),
});

export const evalRunUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Evaluation run name is required")
    .max(100, "Name must be 100 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer")
    .optional()
    .or(z.literal("")),
  status: evalRunStatusEnum,
  prompt_id: z.coerce.number().positive().optional().or(z.literal("")),
  prompt_version_id: z.coerce.number().positive().optional().or(z.literal("")),
  rubric_id: z.union([
    z.coerce.number().positive(),
    z.literal(""),
    z.null(),
  ]).optional(),
});
