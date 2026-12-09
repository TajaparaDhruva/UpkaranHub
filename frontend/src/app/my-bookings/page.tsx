"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Package,
  ArrowUpRight,
  ClipboardList,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import ConfirmationModal from "@/components/common/ConfirmationModal";

import type { Booking } from "@/types/booking";

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
] as const;

type BookingFilter = (typeof filters)[number];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<BookingFilter>("All");
  const [search, setSearch] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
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

      setBookings(result?.data?.bookings || []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load bookings.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialBookings() {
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

    void loadInitialBookings();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredBookings = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "All" || booking.status === activeFilter;

      const matchesSearch =
        booking.equipmentName.toLowerCase().includes(searchTerm) ||
        booking.id.toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  const statusCounts: Record<BookingFilter, number> = {
    All: bookings.length,
    Pending: bookings.filter((booking) => booking.status === "Pending").length,
    Approved: bookings.filter((booking) => booking.status === "Approved").length,
    Rejected: bookings.filter((booking) => booking.status === "Rejected").length,
    Completed: bookings.filter((booking) => booking.status === "Completed")
      .length,
  };

  const clearFilters = () => {
    setActiveFilter("All");
    setSearch("");
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;

    setIsCancelling(true);
    try {
      const response = await fetch(`/api/bookings/${cancelTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: "Cancelled" }),
      });

      const result = await response.json();
      if (!response.ok || !result?.data?.booking) {
        throw new Error(result?.message || "Unable to cancel booking.");
      }

      toast.success("Booking cancelled successfully.");
      setCancelTarget(null);
      await fetchBookings();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to cancel booking.";
      toast.error(message);
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <ProtectedRoute allowedRole="student">
      <main className="min-h-screen bg-[#F7F1E7]">
        <DashboardNavbar />

        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">
          <PageHeader
            eyebrow="Booking History"
            title="My Bookings"
            description="Track your equipment requests and manage your booking history."
          />

          <section className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {filters.map((filter) => {
              const isActive = activeFilter === filter;

              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  aria-pressed={isActive}
                  className={`rounded-2xl border p-5 text-left transition ${
                    isActive
                      ? "border-[#34483C] bg-[#34483C] text-white"
                      : "border-[#E5DDCE] bg-white text-[#292D28] hover:border-[#87917A]"
                  }`}
                >
                  <p
                    className={`text-xs ${
                      isActive ? "text-[#D5DDD3]" : "text-[#77766E]"
                    }`}
                  >
                    {filter === "All" ? "Total Bookings" : filter}
                  </p>

                  <p className="mt-3 text-2xl font-semibold">
                    {statusCounts[filter]}
                  </p>
                </button>
              );
            })}
          </section>

          <section className="mt-9">
            <div className="max-w-lg">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search by equipment or booking ID..."
              />
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#292D28]">
                {activeFilter === "All"
                  ? "All Bookings"
                  : `${activeFilter} Bookings`}
              </h2>

              <p className="text-xs text-[#77766E]">
                {filteredBookings.length} results
              </p>
            </div>

            {isLoading ? (
              <LoadingSpinner text="Loading your bookings..." />
            ) : filteredBookings.length > 0 ? (
              <div className="space-y-4">
                {filteredBookings.map((booking) => {
                  const canCancel =
                    booking.status === "Pending" ||
                    booking.status === "Approved";

                  return (
                    <article
                      key={booking.id}
                      className="rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFE5D5] text-[#34483C]">
                            <Package size={22} />
                          </div>

                          <div>
                            <h3 className="font-semibold text-[#292D28]">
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

                        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                          <StatusBadge status={booking.status} />

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(booking)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <XCircle size={14} />
                              Cancel
                            </button>
                          )}

                          <Link
                            href={`/resources/${booking.equipmentId}`}
                            className="inline-flex items-center gap-1 text-sm font-medium text-[#34483C] hover:underline"
                          >
                            View Equipment
                            <ArrowUpRight size={16} />
                          </Link>
                        </div>
                      </div>

                      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E5DDCE] pt-5 sm:grid-cols-3">
                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={18}
                            className="mt-0.5 text-[#87917A]"
                          />

                          <div>
                            <p className="text-xs text-[#87917A]">Booking Date</p>

                            <p className="mt-1 text-sm font-medium text-[#292D28]">
                              {booking.bookingDate}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={18}
                            className="mt-0.5 text-[#87917A]"
                          />

                          <div>
                            <p className="text-xs text-[#87917A]">Return Date</p>

                            <p className="mt-1 text-sm font-medium text-[#292D28]">
                              {booking.returnDate}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <ClipboardList
                            size={18}
                            className="mt-0.5 text-[#87917A]"
                          />

                          <div>
                            <p className="text-xs text-[#87917A]">Purpose</p>

                            <p className="mt-1 text-sm font-medium text-[#292D28]">
                              {booking.purpose}
                            </p>
                          </div>
                        </div>
                      </div>

                      {booking.managerResponse && (
                        <p className="mt-4 border-t border-[#F0EBE2] pt-3 text-xs text-[#77766E]">
                          Manager note: {booking.managerResponse}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No bookings found"
                description={
                  bookings.length === 0
                    ? "You have not submitted any equipment bookings yet."
                    : "Try changing your search or booking status filter."
                }
                action={
                  bookings.length === 0 ? (
                    <Link
                      href="/resources"
                      className="mt-2 inline-flex text-sm font-semibold text-[#34483C] hover:underline"
                    >
                      Browse Equipment
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-2 text-sm font-semibold text-[#34483C] hover:underline"
                    >
                      Clear filters
                    </button>
                  )
                }
              />
            )}
          </section>

          <div className="mt-10 text-center">
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#34483C] hover:underline"
            >
              Browse More Equipment
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <ConfirmationModal
          isOpen={Boolean(cancelTarget)}
          title="Cancel Booking"
          description={
            cancelTarget
              ? `Are you sure you want to cancel your booking for ${cancelTarget.equipmentName}?`
              : ""
          }
          confirmText="Yes, Cancel Booking"
          cancelText="Keep Booking"
          variant="danger"
          loading={isCancelling}
          onConfirm={handleConfirmCancel}
          onCancel={() => setCancelTarget(null)}
        />
      </main>
    </ProtectedRoute>
  );
}
