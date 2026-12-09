import type { NextRequest } from "next/server";
import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuth, requireRole } from "@/lib/auth";
import { formatZodErrors } from "@/lib/validation";
import {
  createBooking,
  listBookings,
  ServiceError,
} from "@/services/booking.service";
import { createBookingSchema } from "@/validators/booking";

export async function GET(request: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) {
    return auth.error;
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const bookings = await listBookings({
      actor: auth.user,
      status,
      search,
    });

    return successResponse({ bookings }, undefined, 200);
  } catch (error) {
    console.error("List bookings error:", error);
    return errorResponse("Unable to load bookings.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireRole(["student"]);
  if (auth.error) {
    return auth.error;
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = formatZodErrors(parsed.error);
      return errorResponse(message, 400, fieldErrors);
    }

    const booking = await createBooking({
      userId: auth.user.id,
      equipmentId: parsed.data.equipmentId,
      bookingDate: parsed.data.bookingDate,
      returnDate: parsed.data.returnDate,
      purpose: parsed.data.purpose,
    });

    return successResponse(
      { booking },
      "Booking request submitted successfully!",
      201
    );
  } catch (error) {
    if (error instanceof ServiceError) {
      return errorResponse(error.message, error.status);
    }
    console.error("Create booking error:", error);
    return errorResponse("Unable to submit booking request.", 500);
  }
}
