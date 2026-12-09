import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be at most 30 characters")
    .optional()
    .default(""),
  department: z
    .string()
    .trim()
    .max(100, "Department must be at most 100 characters")
    .optional()
    .default(""),
});
