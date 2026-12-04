
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import DashboardNavbar from "@/components/layout/DashboardNavbar";
import PageHeader from "@/components/common/PageHeader";
import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#F7F1E7]">
      <DashboardNavbar />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">

        <Link
          href="/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#87917A] transition hover:text-[#34483C]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <PageHeader
          eyebrow="Account Settings"
          title="My Profile"
          description="Manage your account details and personal information."
        />

        <div className="mt-9">
          <ProfileForm />
        </div>

      </div>
    </main>
  );
}
