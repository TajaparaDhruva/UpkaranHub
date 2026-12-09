import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function ResetPasswordPage() {
  return (
    <main className="grid min-h-screen bg-[#F7F1E7] lg:grid-cols-2">
      {/* Form section */}
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:px-20">
        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-semibold text-[#34483C]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#34483C] text-white">
            <Package size={22} />
          </span>
          UpkaranHub
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <Suspense fallback={<LoadingSpinner text="Loading reset form..." />}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </section>

      {/* Welcome section */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#34483C] p-12 text-white lg:flex">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full border border-white/10" />

        <div className="relative">
          <p className="text-sm font-medium tracking-[0.25em] text-[#D6C8B2]">
            UPKARANHUB
          </p>
        </div>

        <div className="relative max-w-lg">
          <h2 className="text-5xl font-semibold leading-tight">
            Your account. Your security.
          </h2>

          <p className="mt-6 max-w-md text-base leading-8 text-white/70">
            Protect your account with a strong password and
            continue managing your equipment bookings.
          </p>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-white/60">
          <ArrowLeft size={16} />
          Book. Manage. Get It Done.
        </div>
      </section>
    </main>
  );
}
