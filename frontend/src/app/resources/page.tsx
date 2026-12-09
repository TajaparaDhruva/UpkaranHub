"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useEffect, useMemo, useState } from "react";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import EquipmentCard from "@/components/equipment/EquipmentCard";
import { RESOURCE_CATEGORIES, type Resource } from "@/types/resource";
import { SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import SearchInput from "@/components/common/SearchInput";
import PageHeader from "@/components/common/PageHeader";
import EmptyState from "@/components/common/EmptyState";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const categories = ["All", ...RESOURCE_CATEGORIES];

export default function ResourcesPage() {
  const [equipmentList, setEquipmentList] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let cancelled = false;

    async function fetchResources() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/resources", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result?.message || "Failed to load equipment.");
        }

        if (!cancelled) {
          setEquipmentList(result?.data?.resources || []);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load equipment.";
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchResources();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredEquipment = useMemo(() => {
    return equipmentList.filter((equipment) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        equipment.name.toLowerCase().includes(searchTerm) ||
        equipment.description.toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "All" || equipment.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [equipmentList, search, category]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
  };

  return (
    <ProtectedRoute allowedRole="student">
      <main className="min-h-screen bg-[#F7F1E7]">
        <DashboardNavbar />

        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
          <PageHeader
            eyebrow="Equipment Library"
            title="Browse Equipment"
            description="Find and book the equipment you need for your projects."
          />

          <section className="mt-9 flex flex-col gap-4 rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:flex-row">
            <div className="flex-1">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search equipment..."
                className="[&_input]:bg-[#F7F1E7] [&_input]:py-3.5"
              />
            </div>

            <div className="flex items-center gap-3 sm:w-64">
              <SlidersHorizontal
                size={19}
                className="shrink-0 text-[#87917A]"
              />

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] px-4 py-3.5 text-sm text-[#292D28] outline-none transition focus:border-[#34483C] focus:ring-2 focus:ring-[#34483C]/10"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Categories" : item}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <div className="mt-10 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#292D28]">
              Available Equipment
            </h2>

            <p className="text-sm text-[#77766E]">
              {filteredEquipment.length} items found
            </p>
          </div>

          {isLoading ? (
            <LoadingSpinner text="Loading equipment..." />
          ) : filteredEquipment.length > 0 ? (
            <section className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEquipment.map((equipment) => (
                <EquipmentCard
                  key={equipment.id}
                  equipment={equipment}
                />
              ))}
            </section>
          ) : (
            <div className="mt-6">
              <EmptyState
                title="No equipment found"
                description="Try another search term or choose a different category."
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-2 text-sm font-semibold text-[#34483C] transition hover:underline"
                  >
                    Clear filters
                  </button>
                }
              />
            </div>
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}
