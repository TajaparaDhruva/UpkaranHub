export const BOOKING_STATUSES = [
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
  "Cancelled",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type Booking = {
  id: string;
  equipmentId: string;
  equipmentName: string;
  category: string;
  bookingDate: string;
  returnDate: string;
  status: BookingStatus;
  purpose: string;
  managerResponse?: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  createdAt?: string;
  updatedAt?: string;
};
