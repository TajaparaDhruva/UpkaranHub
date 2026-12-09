"use client";

import { useEffect, useState } from "react";
import { UserRound, Mail, Phone, Building2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function ProfileForm() {
  const { user, login, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!user) {
        setIsFetchingProfile(false);
        return;
      }

      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone || "");
      setDepartment(user.department || "");

      try {
        const response = await fetch("/api/users/profile", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();
        if (!cancelled && response.ok && result?.data?.user) {
          const profileUser = result.data.user;
          setName(profileUser.name || "");
          setEmail(profileUser.email || "");
          setPhone(profileUser.phone || "");
          setDepartment(profileUser.department || "");
        }
      } catch {
        // Keep existing AuthContext values if network fails briefly.
      } finally {
        if (!cancelled) {
          setIsFetchingProfile(false);
        }
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (!user || !name.trim()) {
      setError("Full name is required.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          department: department.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result?.data?.user) {
        const message = result?.message || "Unable to update profile.";
        setError(message);
        toast.error(message);
        return;
      }

      const updatedUser = result.data.user;
      login(updatedUser);
      setName(updatedUser.name);
      setPhone(updatedUser.phone || "");
      setDepartment(updatedUser.department || "");
      setSaved(true);
      toast.success("Profile updated successfully!");

      setTimeout(() => {
        setSaved(false);
      }, 3000);
    } catch {
      const message = "Unable to connect to the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || isFetchingProfile) {
    return (
      <div className="rounded-2xl border border-[#E5DDCE] bg-white p-8 text-center text-[#77766E]">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-[#E5DDCE] bg-white p-8 text-center">
        <p className="text-[#77766E]">
          Please log in to view your profile.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl rounded-2xl border border-[#E5DDCE] bg-white p-6 shadow-sm sm:p-8">

      <div className="mb-8 flex items-center gap-4 border-b border-[#E5DDCE] pb-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFE5D5] text-[#34483C]">
          <UserRound size={32} />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-[#292D28]">
            {user.name}
          </h2>

          <p className="text-sm capitalize text-[#87917A]">
            {user.role} Account
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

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
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              placeholder="Enter your name"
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
              value={email}
              readOnly
              className="w-full cursor-not-allowed rounded-xl border border-[#E5DDCE] bg-gray-100 py-3 pl-11 pr-4 text-sm text-[#77766E] outline-none"
            />
          </div>

          <p className="mt-1 text-xs text-[#99958C]">
            Email address cannot be changed here.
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
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              placeholder="Enter your phone number"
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
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-[#E5DDCE] bg-[#F7F1E7] py-3 pl-11 pr-4 text-sm text-[#292D28] outline-none transition focus:border-[#34483C]"
              placeholder="Enter your department"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-3">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 rounded-xl bg-[#34483C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#293B30] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Save size={17} />
            {isSaving ? "Saving..." : "Save Changes"}
          </button>

          {saved && (
            <p className="text-sm font-medium text-green-700">
              Profile updated successfully!
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
