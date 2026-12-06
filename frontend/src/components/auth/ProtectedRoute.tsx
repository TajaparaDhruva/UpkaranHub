
"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/common/LoadingSpinner";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRole: "student" | "manager";
};

export default function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== allowedRole) {
      const correctDashboard =
        user.role === "manager"
          ? "/manager/dashboard"
          : "/dashboard";

      router.replace(correctDashboard);
    }
  }, [user, isLoading, allowedRole, router, pathname]);

  if (isLoading || !user || user.role !== allowedRole) {
    return (
      <LoadingSpinner
        fullScreen
        text="Checking your access..."
      />
    );
  }

  return <>{children}</>;
}
