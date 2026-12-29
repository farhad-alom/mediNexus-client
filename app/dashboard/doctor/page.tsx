"use client";

import { DoctorAppointmentsCard } from "@/components/appointments/doctor-appointments-card";
import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DoctorReportsApprovalCard } from "@/components/diagnostics/doctor-reports-approval-card";
import { AppShell } from "@/components/layout/app-shell";
import { DoctorQueueConsole } from "@/components/queue/doctor-queue-console";

export default function DoctorDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <AppShell
        title="Doctor Queue Console"
        breadcrumbSection={user?.doctorProfile?.specialty ?? "Clinician"}
        subtitle={`${user?.doctorProfile?.branchName ?? "Dhaka Main Branch"} • ${user?.doctorProfile?.slotMinutes ?? 15}-min slots • Auto-polls every 5s`}
      >
        <DoctorQueueConsole />
        <DoctorReportsApprovalCard />
        <DoctorAppointmentsCard />
      </AppShell>
    </ProtectedRoute>
  );
}
