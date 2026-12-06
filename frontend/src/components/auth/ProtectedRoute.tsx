
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/common/LoadingSpinner";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRole: "student" | "manager" | "both";
};

export default function ProtectedRoute({
  children,
  allowedRole,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const hasAccess =
    allowedRole === "both" ||
    user?.role === allowedRole;

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!hasAccess) {
      router.replace(
        user.role === "manager"
          ? "/manager/dashboard"
          : "/dashboard"
      );
    }
  }, [user, isLoading, hasAccess, router]);

  if (isLoading || !user || !hasAccess) {
    return (
      <LoadingSpinner
        fullScreen
        text="Checking your access..."
      />
    );
  }

  return <>{children}</>;
}
