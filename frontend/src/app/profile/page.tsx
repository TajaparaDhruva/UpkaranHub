
import Link from "next/link";
import { ArrowLeft, UserCircle } from "lucide-react";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProfileNavbar from "@/components/layout/ProfileNavbar";
import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfilePage() {
  return (
    <ProtectedRoute allowedRole="both">
      <main className="min-h-screen bg-[#F7F1E7]">
        <ProfileNavbar />

        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#77766E] transition hover:text-[#34483C]"
          >
            <ArrowLeft size={17} />
            Back
          </Link>

          <div className="mb-8">
            <div className="mb-3 flex items-center gap-3">
              <UserCircle size={28} className="text-[#34483C]" />

              <h1 className="text-3xl font-semibold text-[#292D28]">
                My Profile
              </h1>
            </div>

            <p className="text-sm text-[#77766E]">
              Manage your account details and personal information.
            </p>
          </div>

          <ProfileForm />
        </div>
      </main>
    </ProtectedRoute>
  );
}
