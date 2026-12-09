import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse, successResponse } from "@/lib/api-response";
import { serializeUser, setAuthCookie, signAuthToken } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import type { UserRow } from "@/types/database";
import { loginSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const { email, password, rememberMe } = parsed.data;

    const supabase = getSupabaseAdmin();

    const { data: user, error: lookupError } = await supabase
      .from("users")
      .select(
        "id, name, email, password, role, phone, department, created_at, updated_at"
      )
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    const typedUser = user as UserRow | null;
    if (!typedUser || !typedUser.password) {
      return errorResponse("Invalid email or password.", 401);
    }

    const passwordMatches = await bcrypt.compare(password, typedUser.password);
    if (!passwordMatches) {
      return errorResponse("Invalid email or password.", 401);
    }

    const authUser = serializeUser(typedUser);
    const token = signAuthToken(
      { userId: authUser.id, role: authUser.role },
      Boolean(rememberMe)
    );

    const response = successResponse(
      { user: authUser },
      "Signed in successfully.",
      200
    );

    setAuthCookie(response, token, Boolean(rememberMe));
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Unable to sign in. Please try again.", 500);
  }
}
