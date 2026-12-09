import crypto from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse, successResponse } from "@/lib/api-response";
import { sendPasswordResetEmail } from "@/lib/email";
import { formatZodErrors } from "@/lib/validation";
import { forgotPasswordSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    if (!process.env.EMAIL_PROVIDER_API_KEY) {
      return errorResponse(
        "Email service is not configured on the server. Please configure EMAIL_PROVIDER_API_KEY.",
        503
      );
    }

    const { email } = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data: user, error: lookupError } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      const { error: updateError } = await supabase
        .from("users")
        .update({
          reset_password_token_hash: tokenHash,
          reset_password_expires_at: expiresAt,
        })
        .eq("id", user.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      const appUrl =
        process.env.APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

      const emailResult = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });

      if (!emailResult.sent) {
        return errorResponse(
          emailResult.reason || "Failed to send password reset email.",
          emailResult.configured ? 502 : 503
        );
      }
    }

    return successResponse(
      { submitted: true },
      "If an account exists for that email, a password reset link has been sent.",
      200
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    return errorResponse("Unable to process password reset request.", 500);
  }
}
