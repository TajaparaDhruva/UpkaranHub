"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useEffect, useMemo, useState } from "react";
import ManagerNavbar from "@/components/layout/ManagerNavbar";

import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import LoadingSpinner from "@/components/common/LoadingSpinner";

import type { Booking, BookingStatus as BookingStatusType } from "@/types/booking";

import {
  CalendarDays,
  Package,
  CheckCircle2,
  XCircle,
  Clock,
  PackageCheck,
} from "lucide-react";
import { toast } from "sonner";

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
] as const;

type BookingFilter = (typeof filters)[number];

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<BookingFilter>("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBookings() {
      try {
        const response = await fetch("/api/bookings", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result?.message || "Failed to load bookings.");
        }

        if (!cancelled) {
          setBookings(result?.data?.bookings || []);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : "Unable to load bookings.";
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadBookings();
    return () => {
      cancelled = true;
    };
  }, []);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "All" ||
        booking.status === activeFilter;

      const searchTerm = search.toLowerCase();

      const matchesSearch =
        (booking.studentName || "").toLowerCase().includes(searchTerm) ||
        booking.equipmentName.toLowerCase().includes(searchTerm) ||
        booking.id.toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  // Booking statistics
  const statusCounts = {
    All: bookings.length,
    Pending: bookings.filter(
      (booking) => booking.status === "Pending"
    ).length,
    Approved: bookings.filter(
      (booking) => booking.status === "Approved"
    ).length,
    Rejected: bookings.filter(
      (booking) => booking.status === "Rejected"
    ).length,
    Completed: bookings.filter(
      (booking) => booking.status === "Completed"
    ).length,
  };

  // Update booking status
  const updateBookingStatus = async (
    bookingId: string,
    newStatus: BookingStatusType
  ) => {
    setUpdatingId(bookingId);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      if (!response.ok || !result?.data?.booking) {
        throw new Error(result?.message || "Unable to update booking status.");
      }

      const updatedBooking = result.data.booking as Booking;
      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId ? updatedBooking : booking
        )
      );
      toast.success(`Booking marked as ${updatedBooking.status}.`);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update booking status.";
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setActiveFilter("All");
  };

  return (
    <ProtectedRoute allowedRole="manager">
      <main className="min-h-screen bg-[#F7F1E7]">
        <ManagerNavbar />

        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">

          {/* Page Header */}
          <PageHeader
            eyebrow="Booking Administration"
            title="Manage Bookings"
            description="Review student requests and manage equipment reservations."
          />

          {/* Booking Statistics and Filters */}
          <section className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-2xl border p-5 text-left transition ${
                  activeFilter === filter
                    ? "border-[#34483C] bg-[#34483C] text-white"
                    : "border-[#E5DDCE] bg-white text-[#292D28] hover:border-[#87917A]"
                }`}
              >
                <p
                  className={`text-xs ${
                    activeFilter === filter
                      ? "text-[#D5DDD3]"
                      : "text-[#77766E]"
                  }`}
                >
                  {filter === "All" ? "Total Bookings" : filter}
                </p>

                <p className="mt-3 text-2xl font-semibold">
                  {statusCounts[filter]}
                </p>
              </button>
            ))}
          </section>

          {/* Search */}
          <section className="mt-9 rounded-2xl border border-[#E5DDCE] bg-white p-5">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search student, equipment, or booking ID..."
              className="max-w-xl"
            />
          </section>

          {/* Booking Results */}
          <section className="mt-9">

            {/* Results Heading */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#292D28]">
                {activeFilter === "All"
                  ? "All Booking Requests"
                  : `${activeFilter} Requests`}
              </h2>

              <p className="text-sm text-[#77766E]">
                {filteredBookings.length} results
              </p>
            </div>

            {/* Booking List */}
            {isLoading ? (
              <LoadingSpinner text="Loading booking requests..." />
            ) : filteredBookings.length > 0 ? (
              <div className="space-y-5">
                {filteredBookings.map((booking) => {
                  const isUpdating = updatingId === booking.id;

                  return (
                    <article
                      key={booking.id}
                      className="rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:p-7"
                    >
                      {/* Top Information */}
                      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">

                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFE5D5] text-[#34483C]">
                            <Package size={22} />
                          </div>

                          <div>
                            <h3 className="text-lg font-semibold text-[#292D28]">
                              {booking.equipmentName}
                            </h3>

                            <p className="mt-1 text-xs text-[#87917A]">
                              {booking.category}
                            </p>

                            <p className="mt-2 text-xs text-[#77766E]">
                              Booking ID: {booking.id}
                            </p>
                          </div>
                        </div>

                        {/* Reusable Status Badge */}
                        <StatusBadge status={booking.status} />
                      </div>

                      {/* Booking Details */}
                      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E5DDCE] pt-6 sm:grid-cols-2 lg:grid-cols-4">

                        {/* Student */}
                        <div>
                          <p className="text-xs text-[#87917A]">
                            Student
                          </p>

                          <p className="mt-2 text-sm font-medium text-[#292D28]">
                            {booking.studentName || "Student"}
                          </p>

                          <p className="mt-1 break-all text-xs text-[#77766E]">
                            {booking.studentEmail || ""}
                          </p>
                        </div>

                        {/* Booking Date */}
                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={18}
                            className="mt-0.5 text-[#87917A]"
                          />

                          <div>
                            <p className="text-xs text-[#87917A]">
                              Booking Date
                            </p>

                            <p className="mt-2 text-sm font-medium text-[#292D28]">
                              {booking.bookingDate}
                            </p>
                          </div>
                        </div>

                        {/* Return Date */}
                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={18}
                            className="mt-0.5 text-[#87917A]"
                          />

                          <div>
                            <p className="text-xs text-[#87917A]">
                              Return Date
                            </p>

                            <p className="mt-2 text-sm font-medium text-[#292D28]">
                              {booking.returnDate}
                            </p>
                          </div>
                        </div>

                        {/* Purpose */}
                        <div>
                          <p className="text-xs text-[#87917A]">
                            Booking Purpose
                          </p>

                          <p className="mt-2 text-sm font-medium text-[#292D28]">
                            {booking.purpose}
                          </p>
                        </div>
                      </div>

                      {/* Approve / Reject Actions */}
                      {booking.status === "Pending" && (
                        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#E5DDCE] pt-5">

                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              updateBookingStatus(
                                booking.id,
                                "Rejected"
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <XCircle size={17} />
                            Reject
                          </button>

                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              updateBookingStatus(
                                booking.id,
                                "Approved"
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <CheckCircle2 size={17} />
                            Approve
                          </button>
                        </div>
                      )}

                      {/* Complete Action for Approved Bookings */}
                      {booking.status === "Approved" && (
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DDCE] pt-5">
                          <div className="flex items-center gap-2 text-xs text-[#87917A]">
                            <Clock size={15} />
                            Approved and awaiting equipment return.
                          </div>

                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              updateBookingStatus(
                                booking.id,
                                "Completed"
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <PackageCheck size={17} />
                            Mark Completed
                          </button>
                        </div>
                      )}

                      {/* Reviewed Information */}
                      {booking.status !== "Pending" &&
                        booking.status !== "Approved" && (
                          <div className="mt-5 flex items-center gap-2 border-t border-[#E5DDCE] pt-5 text-xs text-[#87917A]">
                            <Clock size={15} />
                            This booking has already been reviewed.
                          </div>
                        )}
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Reusable Empty State */
              <EmptyState
                title="No booking requests found"
                description="Try changing the search term or status filter."
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-2 text-sm font-semibold text-[#34483C] hover:underline"
                  >
                    Clear filters
                  </button>
                }
              />
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
