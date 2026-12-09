import { requireAuth } from "@/lib/auth";
import { successResponse } from "@/lib/api-response";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  return successResponse({ user: auth.user }, undefined, 200);
}
