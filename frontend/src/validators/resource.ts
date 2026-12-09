import { z } from "zod";
import { RESOURCE_CATEGORIES } from "@/types/resource";

export const createResourceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Equipment name must contain at least 2 characters")
    .max(120, "Equipment name must be at most 120 characters"),
  category: z.enum(RESOURCE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(5, "Description must contain at least 5 characters")
    .max(1000, "Description must be at most 1000 characters"),
  image: z.string().trim().optional(),
  location: z.string().trim().max(120).optional().default(""),
  available: z.boolean().optional().default(true),
});

export const updateResourceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Equipment name must contain at least 2 characters")
      .max(120, "Equipment name must be at most 120 characters")
      .optional(),
    category: z.enum(RESOURCE_CATEGORIES).optional(),
    description: z
      .string()
      .trim()
      .min(5, "Description must contain at least 5 characters")
      .max(1000, "Description must be at most 1000 characters")
      .optional(),
    image: z.string().trim().optional(),
    location: z.string().trim().max(120).optional(),
    available: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update.",
  });
