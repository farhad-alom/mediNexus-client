"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";

export default function PatientDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <AppShell
        title="Patient Dashboard"
        subtitle="Manage your appointments and track your live queue position"
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Signed in as</p>
            <p className="mt-1 text-lg font-semibold text-[#0B1F45]">{user?.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Appointments</p>
            <p className="mt-1 text-sm text-slate-600">
              Doctor slot booking & cancellation will connect in Phase 08–09.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Live Queue (5s Polling)</p>
            <p className="mt-1 text-sm text-slate-600">
              Real-time serial tracking & wait estimate will connect in Phase 10.
            </p>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
