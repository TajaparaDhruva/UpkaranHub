import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse, successResponse } from "@/lib/api-response";
import { formatZodErrors } from "@/lib/validation";
import { resetPasswordSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const { token, password } = parsed.data;
    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const supabase = getSupabaseAdmin();

    const { data: user, error: lookupError } = await supabase
      .from("users")
      .select("id")
      .eq("reset_password_token_hash", tokenHash)
      .gt("reset_password_expires_at", new Date().toISOString())
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (!user) {
      return errorResponse(
        "Invalid or expired password reset token.",
        400
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { error: updateError } = await supabase
      .from("users")
      .update({
        password: hashedPassword,
        reset_password_token_hash: null,
        reset_password_expires_at: null,
      })
      .eq("id", user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    return successResponse(
      { reset: true },
      "Password has been reset successfully.",
      200
    );
  } catch (error) {
    console.error("Reset password error:", error);
    return errorResponse("Unable to reset password. Please try again.", 500);
  }
}
