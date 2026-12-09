"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message =
          result?.message || "Unable to send password reset email.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Password reset request submitted.");
      setSubmitted(true);
    } catch {
      const message = "Unable to connect to the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Link
        href="/login"
        className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-[#87917A] transition hover:text-[#34483C]"
      >
        <ArrowLeft size={17} />
        Back to Login
      </Link>

      {!submitted ? (
        <>
          <div className="mb-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFE5D5] text-[#34483C]">
              <Mail size={26} />
            </div>

            <h1 className="text-3xl font-semibold text-[#292D28]">
              Forgot Password?
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#87917A]">
              Don&apos;t worry. Enter your registered email address and we&apos;ll
              help you reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#292D28]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your registered email"
                  className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#87917A] focus:ring-2 focus:ring-[#87917A]/20"
                />
              </div>

              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#34483C] px-5 py-3.5 text-sm font-medium text-white transition hover:bg-[#293A30] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Sending..." : "Send Reset Link"}
              <Send size={17} />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#87917A]">
            Remember your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#34483C] hover:underline"
            >
              Login
            </Link>
          </p>
        </>
      ) : (
        <div className="py-8 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF0E7] text-[#34483C]">
            <CheckCircle2 size={32} />
          </div>

          <h1 className="text-2xl font-semibold text-[#292D28]">
            Request Submitted
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#87917A]">
            If an account exists, a password reset link has been sent to:
          </p>

          <p className="mt-2 break-all font-medium text-[#34483C]">
            {email}
          </p>

          <p className="mt-4 text-xs leading-5 text-[#87917A]">
            Please check your inbox and follow the reset link within 30 minutes.
          </p>

          <Link
            href="/login"
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#34483C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#293A30]"
          >
            Return to Login
          </Link>

          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 block w-full text-sm font-medium text-[#87917A] hover:text-[#34483C]"
          >
            Try another email
          </button>
        </div>
      )}
    </div>
  );
}
