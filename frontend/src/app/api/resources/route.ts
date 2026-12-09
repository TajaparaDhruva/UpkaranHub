import type { NextRequest } from "next/server";
import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuth, requireRole } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import { createResource, listResources } from "@/services/resource.service";
import { createResourceSchema } from "@/validators/resource";

export async function GET(request: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const available = searchParams.get("available");

    const resources = await listResources({ search, category, available });

    return successResponse({ resources }, undefined, 200);
  } catch (error) {
    console.error("List resources error:", error);
    return errorResponse("Unable to load equipment.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireRole(["manager"]);
  if (auth.error) {
    return auth.error;
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = createResourceSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const resource = await createResource(parsed.data);

    return successResponse(
      { resource },
      "Equipment added successfully.",
      201
    );
  } catch (error) {
    console.error("Create resource error:", error);
    return errorResponse("Unable to create equipment.", 500);
  }
}
