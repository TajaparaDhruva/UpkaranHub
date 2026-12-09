"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Leaf,
  User,
  Mail,
  Lock,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must contain at least 2 characters"),

    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[a-z]/, "Password must contain a lowercase letter")
      .regex(/[0-9]/, "Password must contain a number"),

    confirmPassword: z.string().min(1, "Please confirm your password"),

    role: z.enum(["student", "manager"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const { login } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "student",
    },
  });

  // Watch password while the user types
  const password = watch("password", "");

  // Password requirements
  const requirements = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter (a-z)",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number (0-9)",
      valid: /[0-9]/.test(password),
    },
  ];

  const strength = requirements.filter((item) => item.valid).length;

  const strengthLabel =
    password.length === 0
      ? ""
      : strength <= 2
        ? "Weak"
        : strength === 3
          ? "Medium"
          : "Strong";

  const strengthColor =
    strength <= 2
      ? "bg-red-500"
      : strength === 3
        ? "bg-yellow-500"
        : "bg-green-600";

  const onSubmit = async (data: SignupFormData) => {
    setServerError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: data.name.trim(),
          email: data.email.trim().toLowerCase(),
          password: data.password,
          role: data.role,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.data?.user) {
        const message = result?.message || "Unable to create account.";
        setServerError(message);
        toast.error(message);
        return;
      }

      const createdUser = result.data.user;
      login(createdUser);
      toast.success("Account created successfully!");

      if (createdUser.role === "manager") {
        router.replace("/manager/dashboard");
      } else {
        router.replace("/dashboard");
      }
    } catch {
      const message = "Unable to connect to the server. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Logo */}
      <Link
        href="/"
        className="mb-10 inline-flex items-center gap-2 text-[#34483C]"
      >
        <Leaf size={25} />
        <span className="text-xl font-semibold">UpkaranHub</span>
      </Link>

      {/* Heading */}
      <div className="mb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#87917A]">
          Get Started
        </p>

        <h1 className="font-serif text-4xl font-medium text-[#292D28]">
          Create your account
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#77766E]">
          Join UpkaranHub and make equipment booking easier.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {serverError && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
            {serverError}
          </p>
        )}

        {/* Full Name */}
        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            Full Name
          </label>

          <div className="relative">
            <User
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              {...register("name")}
              className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3.5 pl-12 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
            />
          </div>

          {errors.name && (
            <p className="mt-2 text-xs text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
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
              placeholder="you@example.com"
              {...register("email")}
              className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3.5 pl-12 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
            />
          </div>

          {errors.email && (
            <p className="mt-2 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              {...register("password")}
              className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3.5 pl-12 pr-12 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Password Strength */}
          {password.length > 0 && (
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#77766E]">
                  Password strength
                </span>

                <span
                  className={`text-xs font-semibold ${
                    strength <= 2
                      ? "text-red-600"
                      : strength === 3
                        ? "text-yellow-600"
                        : "text-green-700"
                  }`}
                >
                  {strengthLabel}
                </span>
              </div>

              {/* Strength Bars */}
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={`h-1.5 flex-1 rounded-full transition ${
                      strength >= bar ? strengthColor : "bg-[#E5DDCE]"
                    }`}
                  />
                ))}
              </div>

              {/* Requirements */}
              <div className="space-y-2">
                {requirements.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-2"
                  >
                    {item.valid ? (
                      <Check size={14} className="text-green-600" />
                    ) : (
                      <X size={14} className="text-[#A49C90]" />
                    )}

                    <span
                      className={`text-xs ${
                        item.valid
                          ? "text-green-700"
                          : "text-[#77766E]"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {errors.password && (
            <p className="mt-2 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            Confirm Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            />

            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              {...register("confirmPassword")}
              className="w-full rounded-xl border border-[#E5DDCE] bg-white py-3.5 pl-12 pr-12 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#87917A]"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mt-2 text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="role"
            className="mb-2 block text-sm font-medium text-[#292D28]"
          >
            Account Type
          </label>

          <select
            id="role"
            {...register("role")}
            className="w-full rounded-xl border border-[#E5DDCE] bg-white px-4 py-3.5 text-sm text-[#292D28] outline-none focus:border-[#34483C]"
          >
            <option value="student">Student</option>
            <option value="manager">Manager</option>
          </select>

          {errors.role && (
            <p className="mt-2 text-xs text-red-600">
              {errors.role.message}
            </p>
          )}

          <p className="mt-2 text-xs text-[#87917A]">
            Choose whether you are registering as a student or manager.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#34483C] py-4 text-sm font-semibold text-white transition hover:bg-[#293B30] disabled:opacity-70"
        >
          {isSubmitting ? "Creating account..." : "Create Account"}
          <ArrowRight size={17} />
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-[#77766E]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#34483C] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
