
"use client";

import { useMemo, useState } from "react";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import EquipmentCard from "@/components/equipment/EquipmentCard";
import { equipmentList } from "@/data/equipment";
import { SlidersHorizontal } from "lucide-react";

import SearchInput from "@/components/common/SearchInput";
import PageHeader from "@/components/common/PageHeader";
import EmptyState from "@/components/common/EmptyState";

const categories = [
  "All",
  "Computing",
  "Photography",
  "Presentation",
  "Audio",
  "Design",
];

export default function ResourcesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Filter equipment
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
  }, [search, category]);

  // Clear search and category filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
  };

  return (
    <main className="min-h-screen bg-[#F7F1E7]">
      <DashboardNavbar />

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">

        {/* Page Header */}
        <PageHeader
          eyebrow="Equipment Library"
          title="Browse Equipment"
          description="Find and book the equipment you need for your projects."
        />

        {/* Search and Category Filter */}
        <section className="mt-9 flex flex-col gap-4 rounded-2xl border border-[#E5DDCE] bg-white p-5 sm:flex-row">

          {/* Search Input */}
          <div className="flex-1">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search equipment..."
              className="[&_input]:bg-[#F7F1E7] [&_input]:py-3.5"
            />
          </div>

          {/* Category Filter */}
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

        {/* Results Heading */}
        <div className="mt-10 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#292D28]">
            Available Equipment
          </h2>

          <p className="text-sm text-[#77766E]">
            {filteredEquipment.length} items found
          </p>
        </div>

        {/* Equipment Cards */}
        {filteredEquipment.length > 0 ? (
          <section className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEquipment.map((equipment) => (
              <EquipmentCard
                key={equipment.id}
                equipment={equipment}
              />
            ))}
          </section>
        ) : (
          /* Empty State */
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
  );
}
