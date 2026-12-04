
"use client";

import { useState } from "react";
import { UserRound, Mail, Phone, Building2, Save, RotateCcw } from "lucide-react";

type ProfileData = {
  name: string;
  email: string;
  phone: string;
  department: string;
};

const initialProfile: ProfileData = {
  name: "",
  email: "",
  phone: "",
  department: "",
};

export default function ProfileForm() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [saved, setSaved] = useState(false);

  const handleChange = (
    field: keyof ProfileData,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!profile.name.trim()) {
      alert("Please enter your full name.");
      return;
    }

    setSaved(true);
  };

  const handleCancel = () => {
    setProfile(initialProfile);
    setSaved(false);
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

      <section className="h-fit rounded-2xl border border-[#E5DDCE] bg-white p-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#EFE5D5] text-[#34483C]">
            <UserRound size={42} />
          </div>

          <h2 className="mt-4 text-xl font-semibold text-[#292D28]">
            {profile.name || "Your Name"}
          </h2>

          <p className="mt-1 text-sm text-[#87917A]">
            {profile.email || "Your email address"}
          </p>

          <span className="mt-4 rounded-full bg-[#EFE5D5] px-4 py-1.5 text-xs font-medium text-[#34483C]">
            Account Profile
          </span>
        </div>

        <div className="mt-7 border-t border-[#E5DDCE] pt-5">
          <p className="text-sm leading-6 text-[#77766E]">
            Keep your personal information updated to make managing your equipment bookings easier.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E5DDCE] bg-white p-6 sm:p-8 lg:col-span-2">
        <div className="mb-7">
          <h2 className="text-xl font-semibold text-[#292D28]">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-[#87917A]">
            Update your account details below.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-[#292D28]">
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />

              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#292D28]">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />

              <input
                type="email"
                value={profile.email}
                readOnly
                placeholder="Email will appear after login integration"
                className="w-full cursor-not-allowed rounded-xl border border-[#E5DDCE] bg-[#EFE5D5] py-3 pl-11 pr-4 text-sm text-[#77766E] outline-none"
              />
            </div>

            <p className="mt-2 text-xs text-[#87917A]">
              Your registered email cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#292D28]">
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />

              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="Enter your phone number"
                className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#292D28]">
              Department
            </label>

            <div className="relative">
              <Building2
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#87917A]"
              />

              <input
                type="text"
                value={profile.department}
                onChange={(e) => handleChange("department", e.target.value)}
                placeholder="Enter your department"
                className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              />
            </div>
          </div>

          {saved && (
            <div
              role="status"
              className="rounded-xl border border-[#87917A] bg-[#EFE5D5] p-3 text-sm text-[#34483C]"
            >
              Profile details saved successfully for this session.
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3 border-t border-[#E5DDCE] pt-6">

            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5DDCE] px-5 py-3 text-sm font-medium text-[#34483C] transition hover:bg-[#F7F1E7]"
            >
              <RotateCcw size={16} />
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#34483C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#293B30]"
            >
              <Save size={16} />
              Save Changes
            </button>

          </div>
        </form>
      </section>
    </div>
  );
}
