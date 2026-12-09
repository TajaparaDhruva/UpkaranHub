"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  Clock,
  CalendarCheck,
  ArrowUpRight,
  ClipboardList,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ManagerNavbar from "@/components/layout/ManagerNavbar";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import type { Resource } from "@/types/resource";
import type { Booking } from "@/types/booking";

function getStatusStyle(status: string) {
  switch (status) {
    case "Approved":
      return "bg-[#E7EFE5] text-[#34483C]";
    case "Pending":
      return "bg-[#F6EEDC] text-[#96713B]";
    case "Rejected":
      return "bg-[#FCE8E6] text-[#B54747]";
    default:
      return "bg-[#EFEFEF] text-[#666666]";
  }
}

function formatDisplayDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ManagerDashboardPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setIsLoading(true);
      try {
        const [resourcesRes, bookingsRes] = await Promise.all([
          fetch("/api/resources", { credentials: "include", cache: "no-store" }),
          fetch("/api/bookings", { credentials: "include", cache: "no-store" }),
        ]);

        const [resourcesJson, bookingsJson] = await Promise.all([
          resourcesRes.json(),
          bookingsRes.json(),
        ]);

        if (!resourcesRes.ok) {
          throw new Error(
            resourcesJson?.message || "Failed to load equipment."
          );
        }
        if (!bookingsRes.ok) {
          throw new Error(bookingsJson?.message || "Failed to load bookings.");
        }

        if (!cancelled) {
          setResources(resourcesJson?.data?.resources || []);
          setBookings(bookingsJson?.data?.bookings || []);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load manager dashboard.";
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

  const totalEquipment = resources.length;
  const availableEquipment = resources.filter((item) => item.available).length;
  const pendingRequests = bookings.filter((b) => b.status === "Pending").length;
  const approvedBookings = bookings.filter((b) => b.status === "Approved").length;

  const stats = [
    {
      title: "Total Equipment",
      value: String(totalEquipment).padStart(2, "0"),
      description: "Resources registered",
      icon: Package,
    },
    {
      title: "Available Equipment",
      value: String(availableEquipment).padStart(2, "0"),
      description: "Ready for booking",
      icon: CheckCircle2,
    },
    {
      title: "Pending Requests",
      value: String(pendingRequests).padStart(2, "0"),
      description: "Awaiting your approval",
      icon: Clock,
    },
    {
      title: "Approved Bookings",
      value: String(approvedBookings).padStart(2, "0"),
      description: "Currently approved",
      icon: CalendarCheck,
    },
  ];

  const recentBookings = bookings.slice(0, 5);

  return (
    <ProtectedRoute allowedRole="manager">
      <main className="min-h-screen bg-[#F7F1E7]">
        <ManagerNavbar />

        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10 lg:py-14">
          {/* Welcome section */}
          <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#87917A]">
                Manager Dashboard
              </p>

              <h1 className="mt-3 font-serif text-3xl text-[#292D28] sm:text-4xl">
                Welcome back, {user?.name || "Manager"}!
              </h1>

              <p className="mt-3 text-sm leading-7 text-[#77766E]">
                Here&apos;s what&apos;s happening with your equipment and bookings.
              </p>
            </div>

            <Link
              href="/manager/resources"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30]"
            >
              <Plus size={17} />
              Add Equipment
            </Link>
          </section>

          {/* Statistics */}
          <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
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
                </article>
              );
            })}
          </section>

          {/* Quick actions */}
          <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <Link
              href="/manager/resources"
              className="group flex items-center justify-between rounded-2xl border border-[#E5DDCE] bg-white p-6 transition hover:border-[#87917A]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE5D5] text-[#34483C]">
                  <Package size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#292D28]">
                    Manage Equipment
                  </h3>

                  <p className="mt-1 text-sm text-[#77766E]">
                    Add, update, and manage resources.
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-[#87917A] transition group-hover:text-[#34483C]"
              />
            </Link>

            <Link
              href="/manager/bookings"
              className="group flex items-center justify-between rounded-2xl border border-[#E5DDCE] bg-white p-6 transition hover:border-[#87917A]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFE5D5] text-[#34483C]">
                  <ClipboardList size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#292D28]">
                    Manage Bookings
                  </h3>

                  <p className="mt-1 text-sm text-[#77766E]">
                    Review and process student requests.
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={20}
                className="text-[#87917A] transition group-hover:text-[#34483C]"
              />
            </Link>
          </section>

          {/* Recent bookings */}
          <section className="mt-10 rounded-2xl border border-[#E5DDCE] bg-white p-6 sm:p-8">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-2xl text-[#292D28]">
                  Recent Booking Requests
                </h2>

                <p className="mt-2 text-sm text-[#77766E]">
                  Review the latest equipment booking activity.
                </p>
              </div>

              <Link
                href="/manager/bookings"
                className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-[#34483C] hover:underline"
              >
                View All Bookings
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {isLoading ? (
              <LoadingSpinner text="Loading recent bookings..." />
            ) : recentBookings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="border-b border-[#E5DDCE] text-xs text-[#87917A]">
                      <th className="pb-4 font-medium">Booking ID</th>
                      <th className="pb-4 font-medium">Student</th>
                      <th className="pb-4 font-medium">Equipment</th>
                      <th className="pb-4 font-medium">Date</th>
                      <th className="pb-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b border-[#F0EBE2] last:border-0"
                      >
                        <td className="py-5 text-sm font-medium text-[#34483C]">
                          {booking.id}
                        </td>

                        <td className="py-5 text-sm text-[#292D28]">
                          {booking.studentName || "Student"}
                        </td>

                        <td className="py-5 text-sm text-[#77766E]">
                          {booking.equipmentName}
                        </td>

                        <td className="py-5 text-sm text-[#77766E]">
                          {formatDisplayDate(booking.bookingDate)}
                        </td>

                        <td className="py-5">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(
                              booking.status
                            )}`}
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
                No booking requests submitted yet.
              </p>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}
