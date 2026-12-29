"use client";

import { useState } from "react";
import { Activity, Bell, CalendarCheck, Clock, Plus } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DoctorSlotsBrowser } from "@/components/doctors/doctor-slots-browser";
import { AppShell } from "@/components/layout/app-shell";
import { PatientProfileCard } from "@/components/patients/patient-profile-card";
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

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [viewState, setViewState] = useState<ViewState>("ready");

  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <AppShell
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "Patient"}`}
        breadcrumbSection="Patient Home"
        subtitle="Your upcoming appointments, live queue serial, and schedule notices."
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
                  title: "Booking flow connects in Phase 08–09",
                  description: "Doctor slots and conflict-safe booking are coming next.",
                  variant: "info",
                })
              }
              className="gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
            >
              <Plus className="h-4 w-4" />
              Book Appointment
            </Button>
          </div>
        }
      >
        {/* 4-Column KPI Placeholder Strip (no fake numbers) */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <PlaceholderMetricCard
            label="Next Appointment"
            helper="Awaiting Phase 09 Appointments API"
            phaseBadge="Phase 09"
            icon={<CalendarCheck className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Current Queue Serial"
            helper="Awaiting Phase 10 Live Queue API"
            phaseBadge="Phase 10"
            icon={<Activity className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Estimated Wait"
            helper="Calculated as people ahead × slot length"
            phaseBadge="Phase 10"
            icon={<Clock className="h-4 w-4" />}
          />
          <PlaceholderMetricCard
            label="Schedule Notices"
            helper="Doctor unavailability alerts appear here"
            phaseBadge="Phase 08"
            icon={<Bell className="h-4 w-4" />}
          />
        </section>

        {/* 8/4 Main Dashboard Grid */}
        <section className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <DoctorSlotsBrowser
              onSelectSlot={(doctor, date, slot) =>
                toast({
                  title: `Selected ${doctor.name} • ${slot.slotTime}`,
                  description: `Date ${date} (Serial #${slot.serialNumber}). Booking confirmation connects in Phase 09.`,
                  variant: "info",
                })
              }
            />

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>My Appointments</CardTitle>
                  <CardDescription>
                    View booked slots, serial numbers, and cancellation options (BOOKED
                    only).
                  </CardDescription>
                </div>
                <Badge variant="primary">Patient Scope</Badge>
              </CardHeader>
              <CardContent>
                {viewState === "loading" ? (
                  <LoadingSkeleton rows={3} />
                ) : (
                  <EmptyState
                    title="No appointments loaded yet"
                    description="Once Phase 09 appointment booking APIs are connected, your booked visits and serial numbers will appear here."
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Live Queue Status</CardTitle>
                  <CardDescription>5-second automatic polling</CardDescription>
                </div>
                <Badge variant="teal">Polling Ready</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-[#0B1F45] p-4 text-white">
                  <p className="text-xs text-[#EEF0FF]">Active Serial</p>
                  <p className="mt-1 font-mono text-2xl font-bold">—</p>
                  <p className="mt-1 text-xs text-[#EEF0FF]/80">
                    Check in at reception on your appointment day to enter the waiting
                    queue.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] p-3 text-xs text-[#667085]">
                  Privacy guarantee: Patients never see other patients&apos; personal
                  details.
                </div>
              </CardContent>
            </Card>

            <PatientProfileCard />
          </div>
        </section>
      </AppShell>
    </ProtectedRoute>
  );
}
