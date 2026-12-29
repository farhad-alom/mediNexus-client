"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ROLE_HOME_ROUTE } from "@/lib/permissions";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const targetHref = user ? ROLE_HOME_ROUTE[user.role] : "/login";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#0B1F45]">Access Denied</h1>
        <p className="mt-2 text-sm text-slate-600">
          You do not have permission to view this page with your current role.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={targetHref}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#1149C0]"
          >
            {user ? "Go to my dashboard" : "Go to sign in"}
          </Link>
        </div>
      </div>
    </div>
  );
}
