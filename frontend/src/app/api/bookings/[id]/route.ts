import type { NextRequest } from "next/server";
import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuth } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import {
  getBookingByIdForActor,
  ServiceError,
  updateBookingStatus,
} from "@/services/booking.service";
import { updateBookingSchema } from "@/validators/booking";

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
    const booking = await getBookingByIdForActor(id, auth.user);
    return successResponse({ booking }, undefined, 200);
  } catch (error) {
    if (error instanceof ServiceError) {
      return errorResponse(error.message, error.status);
    }
    console.error("Get booking error:", error);
    return errorResponse("Unable to load booking details.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteParams
) {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const booking = await updateBookingStatus({
      bookingId: id,
      actor: auth.user,
      nextStatus: parsed.data.status,
      managerResponse: parsed.data.managerResponse,
    });

    return successResponse(
      { booking },
      `Booking marked as ${booking.status}.`,
      200
    );
  } catch (error) {
    if (error instanceof ServiceError) {
      return errorResponse(error.message, error.status);
    }
    console.error("Update booking error:", error);
    return errorResponse("Unable to update booking.", 500);
  }
}
