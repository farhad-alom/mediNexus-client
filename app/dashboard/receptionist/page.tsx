"use client";

import { useState } from "react";
import { CalendarDays, Clock, Stethoscope, Users } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DoctorSlotsBrowser } from "@/components/doctors/doctor-slots-browser";
import { MarkUnavailableCard } from "@/components/doctors/mark-unavailable-card";
import { AppShell } from "@/components/layout/app-shell";
import { ReceptionistPatientSearch } from "@/components/patients/receptionist-patient-search";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import {
  EmptyState,
  LoadingSkeleton,
  PlaceholderMetricCard,
} from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";

type ViewState = "ready" | "loading" | "empty";

export default function ReceptionistDashboardPage() {
  const { toast } = useToast();
  const [viewState, setViewState] = useState<ViewState>("ready");
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <ProtectedRoute allowedRoles={["RECEPTIONIST"]}>
      <AppShell
        title="Receptionist Dashboard"
        breadcrumbSection="Front Desk"
        subtitle="Today's appointments, patient check-ins, and doctor availability management."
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
              variant="outline"
              onClick={() => setConfirmOpen(true)}
            >
              Mark Doctor Unavailable
            </Button>
          </div>
        }
      >
        {/* 4-Column KPI Placeholder Strip */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PlaceholderMetricCard
            label="Today's Appointments"
            helper="Awaiting Phase 09 Appointments API"
            phaseBadge="Phase 09"
            icon={<CalendarDays className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Waiting in Queue"
            helper="Awaiting Phase 10 Queue API"
            phaseBadge="Phase 10"
            icon={<Users className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Active Doctors Today"
            helper="Awaiting Phase 08 Doctors API"
            phaseBadge="Phase 08"
            icon={<Stethoscope className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Timezone"
            helper="All slots operate in Asia/Dhaka"
            phaseBadge="Active"
            icon={<Clock className="h-4 w-4" />}
          />
        </section>

        {/* 8/4 Main Dashboard Grid */}
        <section className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <DoctorSlotsBrowser
              onSelectSlot={(doctor, date, slot) =>
                toast({
                  title: `Selected ${doctor.name} • ${slot.slotTime}`,
                  description: `Date ${date} (Serial #${slot.serialNumber}). Walk-in booking connects in Phase 09.`,
                  variant: "info",
                })
              }
            />

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Today&apos;s Appointments &amp; Check-In</CardTitle>
                  <CardDescription>
                    Check in arriving patients (BOOKED → WAITING) or book on behalf of a
                    patient.
                  </CardDescription>
                </div>
                <Badge variant="primary">Reception Scope</Badge>
              </CardHeader>
              <CardContent>
                {viewState === "loading" ? (
                  <LoadingSkeleton rows={4} />
                ) : (
                  <EmptyState
                    title="Appointment desk is ready"
                    description="Today's appointments table and check-in controls will connect here in Phase 09–10."
                  />
                )}
              </CardContent>
            </Card>

            <ReceptionistPatientSearch />
          </div>

          <div className="space-y-6 lg:col-span-4">
            <MarkUnavailableCard />

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Live Queue Overview</CardTitle>
                  <CardDescription>5-second polling monitor</CardDescription>
                </div>
                <Badge variant="teal">Active</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-xl bg-[#0B1F45] p-4 text-white">
                  <p className="text-xs text-[#EEF0FF]">Currently Serving</p>
                  <p className="mt-1 font-mono text-2xl font-bold">—</p>
                  <p className="mt-1 text-xs text-[#EEF0FF]/80">
                    Live doctor queue serials appear here once check-ins begin.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <ConfirmDialog
          open={confirmOpen}
          title="Doctor Unavailability Workflow"
          description="This action will connect to the Phase 08 Doctor Unavailability API to cancel affected appointments with a reason."
          confirmLabel="Got it"
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            toast({
              title: "Doctor unavailability connects in Phase 08",
              description: "Dialog & confirmation pattern verified.",
              variant: "info",
            });
          }}
        />
      </AppShell>
    </ProtectedRoute>
  );
}
