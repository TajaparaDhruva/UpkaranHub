
import Link from "next/link";
import { ArrowLeft, UserCircle } from "lucide-react";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#F7F1E7]">
      <DashboardNavbar />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#87917A] transition hover:text-[#34483C]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <UserCircle size={28} className="text-[#34483C]" />
            <h1 className="text-3xl font-semibold text-[#292D28]">
              My Profile
            </h1>
          </div>

          <p className="text-sm text-[#87917A]">
            Manage your account details and personal information.
          </p>
        </div>

        <ProfileForm />
      </div>
    </main>
  );
}
