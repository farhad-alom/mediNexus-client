"use client";

import { Activity, CalendarCheck, CheckCircle2, Clock, Play } from "lucide-react";
import { DoctorAppointmentsCard } from "@/components/appointments/doctor-appointments-card";
import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceholderMetricCard } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <AppShell
        title="Doctor Queue Console"
        breadcrumbSection={user?.doctorProfile?.specialty ?? "Clinician"}
        subtitle="Manage your personal consultation queue and view today's scheduled patients."
        actions={
          <Button
            type="button"
            onClick={() =>
              toast({
                title: "Queue controls connect in Phase 10",
                description: "Call Next picks the lowest WAITING serial atomically.",
                variant: "info",
              })
            }
            className="gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
          >
            <Play className="h-4 w-4" />
            Call Next Patient
          </Button>
        }
      >
        {/* 4-Column KPI Strip */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PlaceholderMetricCard
            label="Waiting Patients"
            helper="Awaiting Phase 10 Queue API"
            phaseBadge="Phase 10"
            icon={<Activity className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Completed Today"
            helper="Awaiting Phase 10 Queue API"
            phaseBadge="Phase 10"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Queue Polling"
            helper="5-second live refresh in Phase 10"
            phaseBadge="Phase 10"
            icon={<CalendarCheck className="h-4 w-4" />}
          />
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#667085]">Slot Length</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#006A62]">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-bold text-[#0B1F45]">
                {user?.doctorProfile?.slotMinutes ?? 15}m
              </span>
              <Badge variant="success">Configured</Badge>
            </div>
            <p className="mt-2 text-xs text-[#667085]">
              {user?.doctorProfile?.specialty ?? "Specialist"} •{" "}
              {user?.doctorProfile?.branchName ?? "Dhaka Main Branch"}
            </p>
          </Card>
        </section>

        {/* 8/4 Main Dashboard Grid */}
        <section className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <DoctorAppointmentsCard />
          </div>

          <Card className="lg:col-span-4">
            <CardHeader>
              <div>
                <CardTitle>Active Consultation</CardTitle>
                <CardDescription>IN_PROGRESS patient</CardDescription>
              </div>
              <Badge variant="outline">Phase 10</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4">
                <p className="text-xs font-medium text-[#667085]">Current Patient</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#0B1F45]">
                  Queue controls in Phase 10
                </p>
                <p className="mt-1 text-xs text-[#667085]">
                  Call Next and Complete Visit actions will manage your active
                  consultation here.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </AppShell>
    </ProtectedRoute>
  );
}
