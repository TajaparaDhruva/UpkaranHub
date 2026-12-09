import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse, successResponse } from "@/lib/api-response";
import { serializeUser, setAuthCookie, signAuthToken } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import type { PublicUserRow } from "@/types/database";
import { registerSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const { name, email, password, role } = parsed.data;

    const supabase = getSupabaseAdmin();

    const { data: existingUser, error: lookupError } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw new Error(lookupError.message);
    }

    if (existingUser) {
      return errorResponse(
        "An account with this email already exists.",
        409,
        { email: ["An account with this email already exists."] }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { data: createdUser, error: createError } = await supabase
      .from("users")
      .insert({
        name,
        email,
        password: hashedPassword,
        role,
      })
      .select("id, name, email, role, phone, department, created_at, updated_at")
      .single();

    if (createError) {
      if (createError.code === "23505") {
        return errorResponse(
          "An account with this email already exists.",
          409,
          { email: ["An account with this email already exists."] }
        );
      }
      throw new Error(createError.message);
    }

    if (!createdUser) {
      throw new Error("User record was not returned after creation.");
    }

    const authUser = serializeUser(createdUser as PublicUserRow);
    const token = signAuthToken({
      userId: authUser.id,
      role: authUser.role,
    });

    const response = successResponse(
      { user: authUser },
      "Account created successfully.",
      201
    );

    setAuthCookie(response, token);
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse("Unable to create account. Please try again.", 500);
  }
}
