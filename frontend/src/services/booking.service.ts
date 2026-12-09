import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { isValidObjectId } from "@/lib/validation";
import { Booking, type IBooking } from "@/models/Booking";
import { Resource } from "@/models/Resource";
import type { AuthUser } from "@/types/auth";
import type { Booking as BookingDTO, BookingStatus } from "@/types/booking";

type PopulatedUser = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
};

type PopulatedResource = {
  _id: mongoose.Types.ObjectId;
  name: string;
  category: string;
};

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseDateOnly(dateString: string): Date | null {
  const parsed = new Date(`${dateString}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

export function serializeBooking(booking: IBooking): BookingDTO {
  const populatedResource = booking.resource as unknown as
    | PopulatedResource
    | mongoose.Types.ObjectId;
  const populatedUser = booking.user as unknown as
    | PopulatedUser
    | mongoose.Types.ObjectId;

  const isResourcePopulated =
    populatedResource &&
    typeof populatedResource === "object" &&
    "name" in populatedResource;

  const isUserPopulated =
    populatedUser &&
    typeof populatedUser === "object" &&
    "name" in populatedUser;

  return {
    id: booking._id.toString(),
    equipmentId: isResourcePopulated
      ? populatedResource._id.toString()
      : booking.resource.toString(),
    equipmentName: isResourcePopulated
      ? populatedResource.name
      : "Unknown Equipment",
    category: isResourcePopulated ? populatedResource.category : "General",
    bookingDate: formatDateOnly(booking.bookingDate),
    returnDate: formatDateOnly(booking.returnDate),
    status: booking.status,
    purpose: booking.purpose,
    managerResponse: booking.managerResponse || "",
    studentId: isUserPopulated
      ? populatedUser._id.toString()
      : booking.user.toString(),
    studentName: isUserPopulated ? populatedUser.name : undefined,
    studentEmail: isUserPopulated ? populatedUser.email : undefined,
    createdAt: booking.createdAt?.toISOString(),
    updatedAt: booking.updatedAt?.toISOString(),
  };
}

export class ServiceError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

async function runWithOptionalTransaction<T>(
  work: (session: mongoose.ClientSession | null) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result: T | undefined;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result as T;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);
    const isUnsupportedTransaction =
      message.includes("Transaction numbers are only allowed on a replica set") ||
      message.includes("does not support transactions");

    if (isUnsupportedTransaction) {
      return work(null);
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

export async function listBookings(params: {
  actor: AuthUser;
  status?: string | null;
  search?: string | null;
}): Promise<BookingDTO[]> {
  await connectToDatabase();

  const query: Record<string, unknown> = {};

  if (params.actor.role === "student") {
    query.user = new mongoose.Types.ObjectId(params.actor.id);
  }

  if (params.status && params.status !== "All") {
    query.status = params.status;
  }

  const bookings = await Booking.find(query)
    .populate("resource", "name category")
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  let serialized = bookings.map(serializeBooking);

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
  if (!isValidObjectId(bookingId)) {
    throw new ServiceError("Invalid booking ID.", 400);
  }

  await connectToDatabase();

  const booking = await Booking.findById(bookingId)
    .populate("resource", "name category")
    .populate("user", "name email");

  if (!booking) {
    throw new ServiceError("Booking not found.", 404);
  }

  const serialized = serializeBooking(booking);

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
  if (!isValidObjectId(input.equipmentId)) {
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

  await connectToDatabase();

  return runWithOptionalTransaction(async (session) => {
    const resourceQuery = Resource.findById(input.equipmentId);
    if (session) resourceQuery.session(session);
    const resource = await resourceQuery;

    if (!resource) {
      throw new ServiceError("Equipment not found.", 404);
    }

    if (!resource.available) {
      throw new ServiceError(
        "This equipment is currently unavailable for booking.",
        400
      );
    }

    const conflictQuery = Booking.findOne({
      resource: resource._id,
      status: { $in: ["Pending", "Approved"] },
      bookingDate: { $lt: endDate },
      returnDate: { $gt: startDate },
    });
    if (session) conflictQuery.session(session);
    const conflict = await conflictQuery;

    if (conflict) {
      throw new ServiceError(
        "This equipment already has an active or pending booking for the selected dates.",
        409
      );
    }

    const [created] = await Booking.create(
      [
        {
          user: new mongoose.Types.ObjectId(input.userId),
          resource: resource._id,
          bookingDate: startDate,
          returnDate: endDate,
          purpose: input.purpose.trim(),
          status: "Pending",
        },
      ],
      session ? { session } : undefined
    );

    const populatedQuery = Booking.findById(created._id)
      .populate("resource", "name category")
      .populate("user", "name email");
    if (session) populatedQuery.session(session);
    const populated = await populatedQuery;

    if (!populated) {
      throw new ServiceError("Failed to load created booking.", 500);
    }

    return serializeBooking(populated);
  });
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
  if (!isValidObjectId(input.bookingId)) {
    throw new ServiceError("Invalid booking ID.", 400);
  }

  await connectToDatabase();

  return runWithOptionalTransaction(async (session) => {
    const bookingQuery = Booking.findById(input.bookingId);
    if (session) bookingQuery.session(session);
    const booking = await bookingQuery;

    if (!booking) {
      throw new ServiceError("Booking not found.", 404);
    }

    if (input.actor.role === "student") {
      if (booking.user.toString() !== input.actor.id) {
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

      booking.status = "Cancelled";
      await booking.save(session ? { session } : undefined);
    } else {
      const allowedNext = MANAGER_TRANSITIONS[booking.status] || [];
      if (!allowedNext.includes(input.nextStatus)) {
        throw new ServiceError(
          `Cannot change booking status from "${booking.status}" to "${input.nextStatus}".`,
          400
        );
      }

      if (input.nextStatus === "Approved") {
        const conflictQuery = Booking.findOne({
          _id: { $ne: booking._id },
          resource: booking.resource,
          status: "Approved",
          bookingDate: { $lt: booking.returnDate },
          returnDate: { $gt: booking.bookingDate },
        });
        if (session) conflictQuery.session(session);
        const conflict = await conflictQuery;

        if (conflict) {
          throw new ServiceError(
            "Cannot approve this booking because another approved booking overlaps these dates.",
            409
          );
        }
      }

      booking.status = input.nextStatus;
      if (input.managerResponse !== undefined) {
        booking.managerResponse = input.managerResponse.trim();
      }
      booking.reviewedBy = new mongoose.Types.ObjectId(input.actor.id);
      booking.reviewedAt = new Date();

      await booking.save(session ? { session } : undefined);
    }

    const populatedQuery = Booking.findById(booking._id)
      .populate("resource", "name category")
      .populate("user", "name email");
    if (session) populatedQuery.session(session);
    const populated = await populatedQuery;

    if (!populated) {
      throw new ServiceError("Failed to load updated booking.", 500);
    }

    return serializeBooking(populated);
  });
}
