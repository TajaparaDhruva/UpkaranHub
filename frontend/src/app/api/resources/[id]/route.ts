import type { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuth, requireRole } from "@/lib/auth";
import { formatZodErrors, isValidObjectId } from "@/lib/validation";
import { Booking } from "@/models/Booking";
import {
  deleteResource,
  getResourceById,
  updateResource,
} from "@/services/resource.service";
import { updateResourceSchema } from "@/validators/resource";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  context: RouteParams
) {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return errorResponse("Invalid equipment ID.", 400);
    }

    const resource = await getResourceById(id);
    if (!resource) {
      return errorResponse("Equipment not found.", 404);
    }

    return successResponse({ resource }, undefined, 200);
  } catch (error) {
    console.error("Get resource error:", error);
    return errorResponse("Unable to load equipment details.", 500);
  }
}

async function handleUpdate(
  request: NextRequest,
  context: RouteParams
) {
  const auth = await requireRole(["manager"]);
  if (auth.error) {
    return auth.error;
  }

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return errorResponse("Invalid equipment ID.", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = updateResourceSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const resource = await updateResource(id, parsed.data);
    if (!resource) {
      return errorResponse("Equipment not found.", 404);
    }

    return successResponse(
      { resource },
      "Equipment updated successfully.",
      200
    );
  } catch (error) {
    console.error("Update resource error:", error);
    return errorResponse("Unable to update equipment.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteParams
) {
  return handleUpdate(request, context);
}

export async function PUT(
  request: NextRequest,
  context: RouteParams
) {
  return handleUpdate(request, context);
}

export async function DELETE(
  _request: NextRequest,
  context: RouteParams
) {
  const auth = await requireRole(["manager"]);
  if (auth.error) {
    return auth.error;
  }

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return errorResponse("Invalid equipment ID.", 400);
    }

    await connectToDatabase();
    const activeBooking = await Booking.findOne({
      resource: id,
      status: { $in: ["Pending", "Approved"] },
    });

    if (activeBooking) {
      return errorResponse(
        "Cannot delete equipment with pending or approved bookings.",
        409
      );
    }

    const deleted = await deleteResource(id);
    if (!deleted) {
      return errorResponse("Equipment not found.", 404);
    }

    return successResponse(null, "Equipment deleted successfully.", 200);
  } catch (error) {
    console.error("Delete resource error:", error);
    return errorResponse("Unable to delete equipment.", 500);
  }
}
