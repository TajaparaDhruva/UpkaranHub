
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import ConfirmationModal from "@/components/common/ConfirmationModal";

export default function LogoutButton() {
  const [isOpen, setIsOpen] = useState(false);

  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    router.replace("/");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#77766E] transition hover:text-red-600"
      >
        <LogOut size={17} />
        Logout
      </button>

      <ConfirmationModal
        isOpen={isOpen}
        title="Confirm Logout"
        description="Are you sure you want to log out of your UpkaranHub account?"
        confirmText="Yes, Logout"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleLogout}
        onCancel={() => setIsOpen(false)}
      />
    </>
  );
}
