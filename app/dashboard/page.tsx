"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { ROLE_HOME_ROUTE } from "@/lib/permissions";

export default function DashboardRedirectPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    router.replace(ROLE_HOME_ROUTE[user.role]);
  }, [user, isLoading, router]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] text-sm text-slate-600">
      Loading your workspace...
    </div>
  );
}
