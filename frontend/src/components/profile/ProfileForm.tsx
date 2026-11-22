
"use client";

import { useState } from "react";
import { User, Mail, Phone, GraduationCap, ShieldCheck, Save } from "lucide-react";

export default function ProfileForm() {
  const [formData, setFormData] = useState({
    name: "Alex Morgan",
    email: "alex@example.com",
    phone: "",
    department: "Computer Engineering",
  });

  const [message, setMessage] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    console.log("Updated profile:", formData);
    setMessage("Profile updated successfully!");
  }

  const inputClass =
    "w-full rounded-xl border border-[#E5DDCE] bg-white px-4 py-3 text-sm text-[#292D28] outline-none transition focus:border-[#87917A] focus:ring-2 focus:ring-[#87917A]/20";

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
   
      <section className="h-fit rounded-2xl border border-[#E5DDCE] bg-white p-6 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#EFE5D5] text-3xl font-semibold text-[#34483C]">
          {formData.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>

        <h2 className="mt-4 text-xl font-semibold text-[#292D28]">
          {formData.name}
        </h2>

        <p className="mt-1 text-sm text-[#87917A]">
          {formData.email}
        </p>

        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#EFE5D5] px-4 py-2 text-xs font-medium text-[#34483C]">
          <ShieldCheck size={14} />
          Student Account
        </span>

        <div className="mt-6 border-t border-[#E5DDCE] pt-5 text-left">
          <p className="text-xs font-medium uppercase tracking-wider text-[#87917A]">
            Account information
          </p>

          <div className="mt-4 flex items-center gap-3 text-sm text-[#292D28]">
            <GraduationCap size={18} className="text-[#87917A]" />
            Computer Engineering
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5DDCE] bg-white p-6 sm:p-8">
        <div className="mb-7">
          <h2 className="text-xl font-semibold text-[#292D28]">
            Personal Information
          </h2>
          <p className="mt-2 text-sm text-[#87917A]">
            Update your personal details and contact information.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
                className={`${inputClass} pl-11`}
                placeholder="Enter your full name"
              />
            </div>
          </div>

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
                name="email"
                type="email"
                value={formData.email}
                readOnly
                className={`${inputClass} cursor-not-allowed bg-[#F7F1E7] pl-11`}
              />
            </div>
            <p className="mt-2 text-xs text-[#87917A]">
              Your registered email cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-[#292D28]"
            >
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={`${inputClass} pl-11`}
                placeholder="Enter your phone number"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="department"
              className="mb-2 block text-sm font-medium text-[#292D28]"
            >
              Department
            </label>

            <div className="relative">
              <GraduationCap
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />
              <input
                id="department"
                name="department"
                type="text"
                value={formData.department}
                onChange={handleChange}
                className={`${inputClass} pl-11`}
                placeholder="Enter your department"
              />
            </div>
          </div>

          {message && (
            <p
              role="status"
              className="rounded-xl bg-[#EAF0E7] px-4 py-3 text-sm text-[#34483C]"
            >
              {message}
            </p>
          )}

          <div className="flex justify-end border-t border-[#E5DDCE] pt-5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#34483C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#293A30]"
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
