"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";

export default function DoctorDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <AppShell
        title="Doctor Queue Console"
        subtitle="Call next patient and complete active consultations"
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Clinician</p>
            <p className="mt-1 text-lg font-semibold text-[#0B1F45]">{user?.name}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              {user?.doctorProfile?.specialty ?? "Doctor"} •{" "}
              {user?.doctorProfile?.branchName ?? "Dhaka Main Branch"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Active Consultation</p>
            <p className="mt-1 text-sm text-slate-600">
              Call Next & Complete controls will connect in Phase 10.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Slot Duration</p>
            <p className="mt-1 text-lg font-semibold text-[#0B1F45]">
              {user?.doctorProfile?.slotMinutes ?? 15} mins
            </p>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
