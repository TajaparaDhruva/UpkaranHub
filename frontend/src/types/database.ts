import type { UserRole } from "@/types/auth";
import type { BookingStatus } from "@/types/booking";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  department: string;
  reset_password_token_hash: string | null;
  reset_password_expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicUserRow = Omit<
  UserRow,
  "password" | "reset_password_token_hash" | "reset_password_expires_at"
>;

export type ResourceRow = {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  location: string;
  available: boolean;
  created_at: string;
  updated_at: string;
};

export type BookingRow = {
  id: string;
  user_id: string;
  resource_id: string;
  booking_date: string;
  return_date: string;
  purpose: string;
  status: BookingStatus;
  manager_response: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};
