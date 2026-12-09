import { getSupabaseAdmin } from "@/lib/supabase";
import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuth, serializeUser } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import type { PublicUserRow } from "@/types/database";
import { updateProfileSchema } from "@/validators/profile";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  return successResponse({ user: auth.user }, undefined, 200);
}

async function handleProfileUpdate(request: Request) {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const supabase = getSupabaseAdmin();

    // Only allow updating name, phone, and department; never allow role changes.
    const { data: updatedUser, error } = await supabase
      .from("users")
      .update({
        name: parsed.data.name,
        phone: parsed.data.phone ?? "",
        department: parsed.data.department ?? "",
      })
      .eq("id", auth.user.id)
      .select("id, name, email, role, phone, department, created_at, updated_at")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!updatedUser) {
      return errorResponse("User profile not found.", 404);
    }

    return successResponse(
      { user: serializeUser(updatedUser as PublicUserRow) },
      "Profile updated successfully.",
      200
    );
  } catch (error) {
    console.error("Update profile error:", error);
    return errorResponse("Unable to update profile.", 500);
  }
}

export async function PATCH(request: Request) {
  return handleProfileUpdate(request);
}

export async function PUT(request: Request) {
  return handleProfileUpdate(request);
}
