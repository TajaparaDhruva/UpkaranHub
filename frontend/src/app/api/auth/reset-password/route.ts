import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/api-response";
import { formatZodErrors } from "@/lib/validation";
import { User } from "@/models/User";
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

    await connectToDatabase();

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select("+resetPasswordTokenHash +resetPasswordExpiresAt");

    if (!user) {
      return errorResponse(
        "Invalid or expired password reset token.",
        400
      );
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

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
