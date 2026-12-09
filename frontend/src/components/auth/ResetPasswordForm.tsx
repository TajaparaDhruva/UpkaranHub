"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("Reset token is missing or invalid. Please request a new reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError("Password must contain at least one number.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = result?.message || "Unable to reset password.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Password updated successfully!");
      setSuccess(true);
    } catch {
      const message = "Unable to connect to the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E5DDCE] bg-white py-3 pl-11 pr-12 text-sm text-[#292D28] outline-none transition focus:border-[#87917A] focus:ring-2 focus:ring-[#87917A]/20";

  if (success) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF0E7] text-[#34483C]">
          <CheckCircle2 size={34} />
        </div>

        <h1 className="text-2xl font-semibold text-[#292D28]">
          Password Updated!
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#87917A]">
          Your password has been updated successfully.
          You can now return to the login page.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#34483C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#293A30]"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <Link
        href="/forgot-password"
        className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-[#87917A] transition hover:text-[#34483C]"
      >
        <ArrowLeft size={17} />
        Back
      </Link>

      <div className="mb-8">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE5D5] text-[#34483C]">
          <LockKeyhole size={26} />
        </div>

        <h1 className="text-3xl font-semibold text-[#292D28]">
          Create New Password
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#87917A]">
          Choose a strong password that you haven&apos;t used before.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* New password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            New Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter new password"
              required
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            Confirm Password
          </label>

          <div className="relative">
            <LockKeyhole
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="Confirm new password"
              required
              className={inputClass}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#EFE5D5] p-4 text-xs leading-6 text-[#34483C]">
          <p className="font-semibold">Password requirements</p>
          <ul className="mt-1 list-inside list-disc">
            <li>At least 8 characters</li>
            <li>At least one uppercase and one lowercase letter</li>
            <li>At least one number</li>
          </ul>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#34483C] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#293A30] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}
