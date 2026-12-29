"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";

export default function ReceptionistDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["RECEPTIONIST"]}>
      <AppShell
        title="Receptionist Desk"
        subtitle="Manage today's appointments, check-ins, and doctor availability"
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Staff Account</p>
            <p className="mt-1 text-lg font-semibold text-[#0B1F45]">{user?.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Check-In & Booking</p>
            <p className="mt-1 text-sm text-slate-600">
              Patient check-in and walk-in booking will connect in Phase 09–10.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Doctor Unavailability</p>
            <p className="mt-1 text-sm text-slate-600">
              Marking a doctor unavailable with cancellation notices connects in Phase 08.
            </p>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
