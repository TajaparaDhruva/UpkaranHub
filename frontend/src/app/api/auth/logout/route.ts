import { clearAuthCookie } from "@/lib/auth";
import { successResponse } from "@/lib/api-response";

export async function POST() {
  const response = successResponse(null, "Logged out successfully.", 200);
  clearAuthCookie(response);
  return response;
}
