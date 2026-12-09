import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const createBookingSchema = z
  .object({
    equipmentId: z.string().trim().min(1, "Equipment ID is required"),
    bookingDate: z
      .string()
      .trim()
      .regex(datePattern, "Booking date must be in YYYY-MM-DD format"),
    returnDate: z
      .string()
      .trim()
      .regex(datePattern, "Return date must be in YYYY-MM-DD format"),
    purpose: z
      .string()
      .trim()
      .min(3, "Purpose must contain at least 3 characters")
      .max(500, "Purpose must be at most 500 characters"),
  })
  .refine((data) => data.returnDate > data.bookingDate, {
    message: "Return date must be after booking date.",
    path: ["returnDate"],
  });

export const updateBookingSchema = z.object({
  status: z.enum(["Approved", "Rejected", "Completed", "Cancelled"]),
  managerResponse: z.string().trim().max(500).optional(),
});
