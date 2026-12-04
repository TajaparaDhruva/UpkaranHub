
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Package,
  ArrowUpRight,
  ClipboardList,
} from "lucide-react";

import DashboardNavbar from "@/components/layout/DashboardNavbar";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";

import { bookingList } from "@/data/bookings";

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
] as const;

type BookingFilter = (typeof filters)[number];

export default function MyBookingsPage() {
  const [activeFilter, setActiveFilter] =
    useState<BookingFilter>("All");

  const [search, setSearch] = useState("");

  const filteredBookings = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return bookingList.filter((booking) => {
      const matchesStatus =
        activeFilter === "All" ||
        booking.status === activeFilter;

      const matchesSearch =
        booking.equipmentName
          .toLowerCase()
          .includes(searchTerm) ||
        booking.id.toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [activeFilter, search]);

  const statusCounts: Record<BookingFilter, number> = {
    All: bookingList.length,

    Pending: bookingList.filter(
      (booking) => booking.status === "Pending"
    ).length,

    Approved: bookingList.filter(
      (booking) => booking.status === "Approved"
    ).length,

    Rejected: bookingList.filter(
      (booking) => booking.status === "Rejected"
    ).length,

    Completed: bookingList.filter(
      (booking) => booking.status === "Completed"
    ).length,
  };

  const clearFilters = () => {
    setActiveFilter("All");
    setSearch("");
  };

  return (
    <main className="min-h-screen bg-[#F7F1E7]">
      <DashboardNavbar />

      <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">

        {/* Page Header */}
        <PageHeader
          eyebrow="Booking History"
          title="My Bookings"
          description="Track your equipment requests and manage your booking history."
        />

        {/* Booking Statistics */}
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
                    isActive
                      ? "text-[#D5DDD3]"
                      : "text-[#77766E]"
                  }`}
                >
                  {filter === "All"
                    ? "Total Bookings"
                    : filter}
                </p>

                <p className="mt-3 text-2xl font-semibold">
                  {statusCounts[filter]}
                </p>
              </button>
            );
          })}
        </section>

        {/* Search */}
        <section className="mt-9">
          <div className="max-w-lg">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by equipment or booking ID..."
            />
          </div>
        </section>

        {/* Booking List */}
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

          {filteredBookings.length > 0 ? (
            <div className="space-y-4">

              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:p-6"
                >
                  {/* Equipment Information */}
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

                      <Link
                        href={`/resources/${booking.equipmentId}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#34483C] hover:underline"
                      >
                        View Equipment
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E5DDCE] pt-5 sm:grid-cols-3">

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

                        <p className="mt-1 text-sm font-medium text-[#292D28]">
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

                        <p className="mt-1 text-sm font-medium text-[#292D28]">
                          {booking.returnDate}
                        </p>
                      </div>
                    </div>

                    {/* Purpose */}
                    <div className="flex items-start gap-3">
                      <ClipboardList
                        size={18}
                        className="mt-0.5 text-[#87917A]"
                      />

                      <div>
                        <p className="text-xs text-[#87917A]">
                          Purpose
                        </p>

                        <p className="mt-1 text-sm font-medium text-[#292D28]">
                          {booking.purpose}
                        </p>
                      </div>
                    </div>

                  </div>
                </article>
              ))}

            </div>
          ) : (
            <EmptyState
              title="No bookings found"
              description="Try changing your search or booking status filter."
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

        {/* Browse Equipment */}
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
    </main>
  );
}
