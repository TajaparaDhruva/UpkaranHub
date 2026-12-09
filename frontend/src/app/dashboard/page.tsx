"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CalendarCheck,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import type { Booking } from "@/types/booking";

function formatDisplayDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/bookings", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result?.message || "Failed to load dashboard data.");
        }

        if (!cancelled) {
          setBookings(result?.data?.bookings || []);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load dashboard.";
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalCount = bookings.length;
  const approvedCount = bookings.filter((b) => b.status === "Approved").length;
  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  const stats = [
    {
      title: "Total Bookings",
      value: String(totalCount).padStart(2, "0"),
      description: "All your booking requests",
      icon: CalendarCheck,
    },
    {
      title: "Active Bookings",
      value: String(approvedCount).padStart(2, "0"),
      description: "Currently approved",
      icon: Package,
    },
    {
      title: "Pending Requests",
      value: String(pendingCount).padStart(2, "0"),
      description: "Waiting for approval",
      icon: Clock,
    },
    {
      title: "Completed",
      value: String(completedCount).padStart(2, "0"),
      description: "Successfully returned",
      icon: CheckCircle2,
    },
  ];

  const recentBookings = bookings.slice(0, 5);

  return (
    <ProtectedRoute allowedRole="student">
      <main className="min-h-screen bg-[#F7F1E7]">
        <DashboardNavbar />

        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">

          <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-[#87917A]">
                STUDENT DASHBOARD
              </p>

              <h1 className="mt-3 font-serif text-3xl text-[#292D28] sm:text-4xl">
                Welcome back, {user?.name || "Student"}!
              </h1>

              <p className="mt-3 text-sm text-[#77766E]">
                Here&apos;s an overview of your equipment bookings.
              </p>
            </div>

            <Link
              href="/resources"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30]"
            >
              <Search size={17} />
              Browse Equipment
            </Link>
          </section>

          <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-[#E5DDCE] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#77766E]">
                      {stat.title}
                    </p>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE5D5] text-[#34483C]">
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2 className="mt-5 text-3xl font-semibold text-[#292D28]">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-[#87917A]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="mt-12 rounded-2xl border border-[#E5DDCE] bg-white p-6 sm:p-8">
            <div className="mb-7 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-[#292D28]">
                  Recent Bookings
                </h2>

                <p className="mt-2 text-sm text-[#77766E]">
                  Check the latest updates on your requests.
                </p>
              </div>

              <Link
                href="/my-bookings"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#34483C] hover:underline"
              >
                View All
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {isLoading ? (
              <LoadingSpinner text="Loading recent bookings..." />
            ) : recentBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-150 text-left">
                  <thead>
                    <tr className="border-b border-[#E5DDCE] text-xs text-[#87917A]">
                      <th className="pb-4 font-medium">Equipment</th>
                      <th className="pb-4 font-medium">Category</th>
                      <th className="pb-4 font-medium">Booking Date</th>
                      <th className="pb-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b border-[#F0EBE2] last:border-0"
                      >
                        <td className="py-5 text-sm font-medium text-[#292D28]">
                          {booking.equipmentName}
                        </td>

                        <td className="py-5 text-sm text-[#77766E]">
                          {booking.category}
                        </td>

                        <td className="py-5 text-sm text-[#77766E]">
                          {formatDisplayDate(booking.bookingDate)}
                        </td>

                        <td className="py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                              booking.status === "Approved"
                                ? "bg-[#E7EFE5] text-[#34483C]"
                                : booking.status === "Pending"
                                  ? "bg-[#F6EEDC] text-[#96713B]"
                                  : booking.status === "Rejected"
                                    ? "bg-[#FCE8E6] text-[#B54747]"
                                    : "bg-[#EFEFEF] text-[#666666]"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-[#77766E]">
                No bookings yet. Browse equipment to submit your first request.
              </p>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
