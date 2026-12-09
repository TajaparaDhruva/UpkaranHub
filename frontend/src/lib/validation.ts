import mongoose from "mongoose";
import type { ZodError } from "zod";

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

export function formatZodErrors(error: ZodError): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }

  const firstMessage =
    error.issues[0]?.message || "Invalid request payload.";

  return {
    message: firstMessage,
    fieldErrors,
  };
}
