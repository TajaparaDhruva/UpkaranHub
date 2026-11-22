"use client";

import { useMemo, useState } from "react";
import ManagerNavbar from "@/components/layout/ManagerNavbar";
import BookingStatus from "@/components/bookings/BookingStatus";
import {
  bookingList,
  type Booking,
  type BookingStatus as BookingStatusType,
} from "@/data/bookings";
import {
  Search,
  CalendarDays,
  Package,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Clock,
} from "lucide-react";

type ManagerBooking = Booking & {
  studentName: string;
  studentEmail: string;
};

const initialBookings: ManagerBooking[] = bookingList.map((booking, index) => ({
  ...booking,
  studentName: [
    "Rahul Patel",
    "Priya Shah",
    "Amit Desai",
    "Neha Patel",
    "Rohan Mehta",
  ][index % 5],
  studentEmail: [
    "rahul@example.com",
    "priya@example.com",
    "amit@example.com",
    "neha@example.com",
    "rohan@example.com",
  ][index % 5],
}));

const filters = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
  "Completed",
] as const;

type BookingFilter = (typeof filters)[number];

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState<ManagerBooking[]>(initialBookings);

  const [activeFilter, setActiveFilter] = useState<BookingFilter>("All");

  const [search, setSearch] = useState("");

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus =
        activeFilter === "All" || booking.status === activeFilter;

      const searchTerm = search.toLowerCase();

      const matchesSearch =
        booking.studentName.toLowerCase().includes(searchTerm) ||
        booking.equipmentName.toLowerCase().includes(searchTerm) ||
        booking.id.toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  const statusCounts = {
    All: bookings.length,
    Pending: bookings.filter((b) => b.status === "Pending").length,
    Approved: bookings.filter((b) => b.status === "Approved").length,
    Rejected: bookings.filter((b) => b.status === "Rejected").length,
    Completed: bookings.filter((b) => b.status === "Completed").length,
  };

  const updateBookingStatus = (
    bookingId: string,
    newStatus: BookingStatusType,
  ) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === bookingId ? { ...booking, status: newStatus } : booking,
      ),
    );
  };

  return (
    <main className="min-h-screen bg-[#F7F1E7]">
      <ManagerNavbar />

      <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#87917A]">
            Booking Administration
          </p>

          <h1 className="mt-3 font-serif text-3xl text-[#292D28] sm:text-4xl">
            Manage Bookings
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#77766E]">
            Review student requests and manage equipment reservations.
          </p>
        </section>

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
                  activeFilter === filter ? "text-[#D5DDD3]" : "text-[#77766E]"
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

        <section className="mt-9 rounded-2xl border border-[#E5DDCE] bg-white p-5">
          <div className="relative max-w-xl">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, equipment, or booking ID..."
              className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3.5 pl-12 pr-4 text-sm outline-none focus:border-[#34483C]"
            />
          </div>
        </section>

        <section className="mt-9">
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

          {filteredBookings.length > 0 ? (
            <div className="space-y-5">
              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:p-7"
                >
                  {/* Top information */}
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

                    <div className="flex flex-wrap items-center gap-3">
                      <BookingStatus status={booking.status} />
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E5DDCE] pt-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-[#87917A]">Student</p>

                      <p className="mt-2 text-sm font-medium text-[#292D28]">
                        {booking.studentName}
                      </p>

                      <p className="mt-1 break-all text-xs text-[#77766E]">
                        {booking.studentEmail}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays
                        size={18}
                        className="mt-0.5 text-[#87917A]"
                      />

                      <div>
                        <p className="text-xs text-[#87917A]">Booking Date</p>

                        <p className="mt-2 text-sm font-medium text-[#292D28]">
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

                        <p className="mt-2 text-sm font-medium text-[#292D28]">
                          {booking.returnDate}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-[#87917A]">Booking Purpose</p>

                      <p className="mt-2 text-sm font-medium text-[#292D28]">
                        {booking.purpose}
                      </p>
                    </div>
                  </div>

                  {booking.status === "Pending" && (
                    <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#E5DDCE] pt-5">
                      <button
                        type="button"
                        onClick={() =>
                          updateBookingStatus(booking.id, "Rejected")
                        }
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <XCircle size={17} />
                        Reject
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateBookingStatus(booking.id, "Approved")
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30]"
                      >
                        <CheckCircle2 size={17} />
                        Approve
                      </button>
                    </div>
                  )}

                  {booking.status !== "Pending" && (
                    <div className="mt-5 flex items-center gap-2 border-t border-[#E5DDCE] pt-5 text-xs text-[#87917A]">
                      <Clock size={15} />
                      This booking has already been reviewed.
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E5DDCE] bg-white px-6 py-16 text-center">
              <ClipboardList size={35} className="mx-auto text-[#87917A]" />

              <h3 className="mt-4 text-lg font-semibold text-[#292D28]">
                No booking requests found
              </h3>

              <p className="mt-2 text-sm text-[#77766E]">
                Try changing the search term or status filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="mt-5 text-sm font-semibold text-[#34483C] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
