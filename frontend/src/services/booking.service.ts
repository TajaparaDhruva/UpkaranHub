import { getSupabaseAdmin } from "@/lib/supabase";
import { isValidUuid } from "@/lib/validation";
import type { AuthUser } from "@/types/auth";
import type { Booking as BookingDTO, BookingStatus } from "@/types/booking";
import type { BookingRow } from "@/types/database";

type JoinedResource = {
  id: string;
  name: string;
  category: string;
};

type JoinedStudent = {
  id: string;
  name: string;
  email: string;
};

type BookingWithRelations = BookingRow & {
  resource?: JoinedResource | JoinedResource[] | null;
  student?: JoinedStudent | JoinedStudent[] | null;
};

const BOOKING_SELECT = `
  id,
  user_id,
  resource_id,
  booking_date,
  return_date,
  purpose,
  status,
  manager_response,
  reviewed_by,
  reviewed_at,
  created_at,
  updated_at,
  resource:resources!bookings_resource_id_fkey(id, name, category),
  student:users!bookings_user_id_fkey(id, name, email)
`;

function unwrapRelation<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function parseDateOnly(dateString: string): Date | null {
  const parsed = new Date(`${dateString}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export function serializeBooking(booking: BookingWithRelations): BookingDTO {
  const resource = unwrapRelation(booking.resource);
  const student = unwrapRelation(booking.student);

  return {
    id: booking.id,
    equipmentId: resource?.id || booking.resource_id,
    equipmentName: resource?.name || "Unknown Equipment",
    category: resource?.category || "General",
    bookingDate: String(booking.booking_date).slice(0, 10),
    returnDate: String(booking.return_date).slice(0, 10),
    status: booking.status,
    purpose: booking.purpose,
    managerResponse: booking.manager_response || "",
    studentId: student?.id || booking.user_id,
    studentName: student?.name,
    studentEmail: student?.email,
    createdAt: booking.created_at,
    updatedAt: booking.updated_at,
  };
}

export class ServiceError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function listBookings(params: {
  actor: AuthUser;
  status?: string | null;
  search?: string | null;
}): Promise<BookingDTO[]> {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("bookings")
    .select(BOOKING_SELECT)
    .order("created_at", { ascending: false });

  if (params.actor.role === "student") {
    query = query.eq("user_id", params.actor.id);
  }

  if (params.status && params.status !== "All") {
    query = query.eq("status", params.status);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Failed to fetch bookings: ${error.message}`);
  }

  let serialized = ((data || []) as BookingWithRelations[]).map(
    serializeBooking
  );

  const searchTerm = params.search?.trim().toLowerCase();
  if (searchTerm) {
    serialized = serialized.filter((booking) => {
      return (
        booking.equipmentName.toLowerCase().includes(searchTerm) ||
        booking.id.toLowerCase().includes(searchTerm) ||
        (booking.studentName?.toLowerCase().includes(searchTerm) ?? false) ||
        (booking.studentEmail?.toLowerCase().includes(searchTerm) ?? false)
      );
    });
  }

  return serialized;
}

export async function getBookingByIdForActor(
  bookingId: string,
  actor: AuthUser
): Promise<BookingDTO> {
  if (!isValidUuid(bookingId)) {
    throw new ServiceError("Invalid booking ID.", 400);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_SELECT)
    .eq("id", bookingId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load booking: ${error.message}`);
  }

  if (!data) {
    throw new ServiceError("Booking not found.", 404);
  }

  const serialized = serializeBooking(data as BookingWithRelations);

  if (actor.role === "student" && serialized.studentId !== actor.id) {
    throw new ServiceError(
      "You do not have permission to view this booking.",
      403
    );
  }

  return serialized;
}

export async function createBooking(input: {
  userId: string;
  equipmentId: string;
  bookingDate: string;
  returnDate: string;
  purpose: string;
}): Promise<BookingDTO> {
  if (!isValidUuid(input.equipmentId)) {
    throw new ServiceError("Invalid equipment ID.", 400);
  }

  const startDate = parseDateOnly(input.bookingDate);
  const endDate = parseDateOnly(input.returnDate);

  if (!startDate || !endDate) {
    throw new ServiceError("Invalid booking or return date.", 400);
  }

  if (endDate <= startDate) {
    throw new ServiceError(
      "Return date must be after booking date.",
      400
    );
  }

  const supabase = getSupabaseAdmin();

  const { data: resource, error: resourceError } = await supabase
    .from("resources")
    .select("id, available")
    .eq("id", input.equipmentId)
    .maybeSingle();

  if (resourceError) {
    throw new Error(`Failed to check equipment: ${resourceError.message}`);
  }

  if (!resource) {
    throw new ServiceError("Equipment not found.", 404);
  }

  if (!resource.available) {
    throw new ServiceError(
      "This equipment is currently unavailable for booking.",
      400
    );
  }

  const { data: conflicts, error: conflictError } = await supabase
    .from("bookings")
    .select("id")
    .eq("resource_id", resource.id)
    .in("status", ["Pending", "Approved"])
    .lt("booking_date", input.returnDate)
    .gt("return_date", input.bookingDate)
    .limit(1);

  if (conflictError) {
    throw new Error(`Failed to check booking conflicts: ${conflictError.message}`);
  }

  if (conflicts && conflicts.length > 0) {
    throw new ServiceError(
      "This equipment already has an active or pending booking for the selected dates.",
      409
    );
  }

  const { data: created, error: createError } = await supabase
    .from("bookings")
    .insert({
      user_id: input.userId,
      resource_id: resource.id,
      booking_date: input.bookingDate,
      return_date: input.returnDate,
      purpose: input.purpose.trim(),
      status: "Pending",
    })
    .select(BOOKING_SELECT)
    .single();

  if (createError || !created) {
    throw new Error(
      `Failed to create booking: ${createError?.message || "Unknown error"}`
    );
  }

  return serializeBooking(created as BookingWithRelations);
}

const MANAGER_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  Pending: ["Approved", "Rejected"],
  Approved: ["Completed"],
  Rejected: [],
  Completed: [],
  Cancelled: [],
};

const STUDENT_CANCELLABLE_STATUSES: BookingStatus[] = ["Pending", "Approved"];

export async function updateBookingStatus(input: {
  bookingId: string;
  actor: AuthUser;
  nextStatus: BookingStatus;
  managerResponse?: string;
}): Promise<BookingDTO> {
  if (!isValidUuid(input.bookingId)) {
    throw new ServiceError("Invalid booking ID.", 400);
  }

  const supabase = getSupabaseAdmin();

  const { data: existing, error: fetchError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", input.bookingId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to fetch booking: ${fetchError.message}`);
  }

  if (!existing) {
    throw new ServiceError("Booking not found.", 404);
  }

  const booking = existing as BookingRow;
  const updates: Record<string, unknown> = {};

  if (input.actor.role === "student") {
    if (booking.user_id !== input.actor.id) {
      throw new ServiceError(
        "You cannot modify another student's booking.",
        403
      );
    }

    if (input.nextStatus !== "Cancelled") {
      throw new ServiceError(
        "Students can only cancel their own bookings.",
        403
      );
    }

    if (!STUDENT_CANCELLABLE_STATUSES.includes(booking.status)) {
      throw new ServiceError(
        `Cannot cancel a booking with status "${booking.status}".`,
        400
      );
    }

    updates.status = "Cancelled";
  } else {
    const allowedNext = MANAGER_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(input.nextStatus)) {
      throw new ServiceError(
        `Cannot change booking status from "${booking.status}" to "${input.nextStatus}".`,
        400
      );
    }

    if (input.nextStatus === "Approved") {
      const { data: conflicts, error: conflictError } = await supabase
        .from("bookings")
        .select("id")
        .neq("id", booking.id)
        .eq("resource_id", booking.resource_id)
        .eq("status", "Approved")
        .lt("booking_date", booking.return_date)
        .gt("return_date", booking.booking_date)
        .limit(1);

      if (conflictError) {
        throw new Error(
          `Failed to check overlapping bookings: ${conflictError.message}`
        );
      }

      if (conflicts && conflicts.length > 0) {
        throw new ServiceError(
          "Cannot approve this booking because another approved booking overlaps these dates.",
          409
        );
      }
    }

    updates.status = input.nextStatus;
    if (input.managerResponse !== undefined) {
      updates.manager_response = input.managerResponse.trim();
    }
    updates.reviewed_by = input.actor.id;
    updates.reviewed_at = new Date().toISOString();
  }

  const { data: updated, error: updateError } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", booking.id)
    .select(BOOKING_SELECT)
    .single();

  if (updateError || !updated) {
    throw new Error(
      `Failed to update booking: ${updateError?.message || "Unknown error"}`
    );
  }

  return serializeBooking(updated as BookingWithRelations);
}
