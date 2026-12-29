"use client";

import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ROLE_HOME_ROUTE, ROLE_LABELS } from "@/lib/permissions";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const targetHref = user ? ROLE_HOME_ROUTE[user.role] : "/login";

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] px-6 py-12">
      <article className="flex w-full max-w-md flex-col justify-between gap-5 rounded-xl border border-[#B42318] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#FEF3F2] px-2.5 py-1 font-mono text-xs font-medium text-[#7A271A]">
              403 • Access Denied
            </span>
            <ShieldOff className="h-6 w-6 text-[#B42318]" aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-heading text-xl font-bold text-[#0B1F45]">
              Insufficient Permissions
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">
              {user ? (
                <>
                  Your assigned role (<strong>{ROLE_LABELS[user.role]}</strong>) does
                  not have permission to access this workspace.
                </>
              ) : (
                "You must sign in with an authorized account to view this page."
              )}
            </p>
          </div>

          <div className="rounded-lg bg-[#FEF3F2] p-3 text-xs leading-relaxed text-[#7A271A]">
            Access is enforced by server-side RBAC policy. Please return to your
            assigned workspace.
          </div>
        </div>

        <Link
          href={targetHref}
          className="inline-flex w-full items-center justify-center rounded-lg bg-[#0B1F45] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#155EEF]"
        >
          {user ? `Return to ${ROLE_LABELS[user.role]} Workspace` : "Sign In"}
        </Link>
      </article>
    </div>
  );
}
