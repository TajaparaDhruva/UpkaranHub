
"use client";

import { useAuth } from "@/context/AuthContext";
import DashboardNavbar from "@/components/layout/DashboardNavbar";
import ManagerNavbar from "@/components/layout/ManagerNavbar";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function ProfileNavbar() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner text="Loading navigation..." />;
  }

  if (user?.role === "manager") {
    return <ManagerNavbar />;
  }

  return <DashboardNavbar />;
}
