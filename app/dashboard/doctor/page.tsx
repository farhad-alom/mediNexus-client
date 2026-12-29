"use client";

import { useState } from "react";
import { Activity, CalendarCheck, CheckCircle2, Clock, Play } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EmptyState,
  LoadingSkeleton,
  PlaceholderMetricCard,
} from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";

type ViewState = "ready" | "loading" | "empty";

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [viewState, setViewState] = useState<ViewState>("ready");

  return (
    <ProtectedRoute allowedRoles={["DOCTOR"]}>
      <AppShell
        title="Doctor Queue Console"
        breadcrumbSection={user?.doctorProfile?.specialty ?? "Clinician"}
        subtitle="Manage your personal consultation queue—call next patient and complete active visits."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Preview state"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E7EC] bg-[#F1F5F9] p-1"
            >
              {(["ready", "loading", "empty"] as const).map((state) => (
                <button
                  key={state}
                  type="button"
                  role="tab"
                  aria-selected={viewState === state}
                  onClick={() => setViewState(state)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    viewState === state
                      ? "bg-white text-[#0B1F45] shadow-xs"
                      : "text-[#667085] hover:text-[#0B1F45]"
                  }`}
                >
                  {state === "ready" ? "Shell" : state}
                </button>
              ))}
            </div>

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
          </div>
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
            label="Booked Today"
            helper="Awaiting Phase 09 Appointments API"
            phaseBadge="Phase 09"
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
          <Card className="lg:col-span-8">
            <CardHeader>
              <div>
                <CardTitle>Waiting &amp; Upcoming Consultations</CardTitle>
                <CardDescription>
                  Ordered by serial number. Only one patient can be IN_PROGRESS at a
                  time.
                </CardDescription>
              </div>
              <Badge variant="primary">Own Queue Only</Badge>
            </CardHeader>
            <CardContent>
              {viewState === "loading" ? (
                <LoadingSkeleton rows={4} />
              ) : (
                <EmptyState
                  title="No patients waiting"
                  description="Checked-in patients for your queue will appear here in Phase 10."
                />
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <div>
                <CardTitle>Active Consultation</CardTitle>
                <CardDescription>IN_PROGRESS patient</CardDescription>
              </div>
              <Badge variant="outline">Idle</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4">
                <p className="text-xs font-medium text-[#667085]">Current Patient</p>
                <p className="mt-1 font-heading text-lg font-bold text-[#0B1F45]">
                  None in progress
                </p>
                <p className="mt-1 text-xs text-[#667085]">
                  Use &ldquo;Call Next Patient&rdquo; to bring the lowest waiting serial
                  into consultation.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </AppShell>
    </ProtectedRoute>
  );
}
