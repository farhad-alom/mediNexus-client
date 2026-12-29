"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, Bell, CalendarCheck, Clock } from "lucide-react";
import {
  PatientAppointmentsCard,
  type AppointmentItem,
} from "@/components/appointments/patient-appointments-card";
import { useAuth } from "@/components/auth/auth-provider";
import { ProtectedRoute } from "@/components/auth/protected-route";
import {
  DoctorSlotsBrowser,
  type DoctorSlotItem,
  type DoctorSummary,
} from "@/components/doctors/doctor-slots-browser";
import { AppShell } from "@/components/layout/app-shell";
import { PatientProfileCard } from "@/components/patients/patient-profile-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { PlaceholderMetricCard } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface PendingSlotSelection {
  doctor: DoctorSummary;
  date: string;
  slot: DoctorSlotItem;
}

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slotsRefreshTrigger, setSlotsRefreshTrigger] = useState(0);
  const [pendingSlot, setPendingSlot] = useState<PendingSlotSelection | null>(null);
  const [booking, setBooking] = useState(false);

  const loadAppointments = useCallback(async () => {
    try {
      const res = await apiFetch<{ appointments: AppointmentItem[] }>("/appointments");
      setAppointments(res.data.appointments);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load appointments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiFetch<{ appointments: AppointmentItem[] }>("/appointments");
        if (active) {
          setAppointments(res.data.appointments);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError ? err.message : "Failed to load appointments."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleConfirmBooking() {
    if (!pendingSlot || booking) return;
    setBooking(true);
    try {
      const res = await apiFetch<{ appointment: AppointmentItem }>("/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctorId: pendingSlot.doctor.id,
          appointmentDate: pendingSlot.date,
          slotTime: pendingSlot.slot.slotTime,
        }),
      });
      setPendingSlot(null);
      setSlotsRefreshTrigger((n) => n + 1);
      await loadAppointments();
      toast({
        title: `Booked! Serial #${res.data.appointment.serialNumber}`,
        description: `${pendingSlot.doctor.name} on ${pendingSlot.date} at ${pendingSlot.slot.slotTime}`,
        variant: "success",
      });
    } catch (err) {
      setPendingSlot(null);
      setSlotsRefreshTrigger((n) => n + 1);
      toast({
        title: err instanceof ApiClientError && err.statusCode === 409 ? "Slot conflict" : "Booking failed",
        description:
          err instanceof ApiClientError ? err.message : "Could not book slot.",
        variant: "error",
      });
    } finally {
      setBooking(false);
    }
  }

  const upcomingCount = appointments.filter((a) =>
    ["BOOKED", "WAITING", "IN_PROGRESS"].includes(a.status)
  ).length;
  const cancelledNotices = appointments.filter(
    (a) => a.status === "CANCELLED" && Boolean(a.cancellationReason)
  ).length;
  const nextAppt = appointments.find((a) =>
    ["BOOKED", "WAITING", "IN_PROGRESS"].includes(a.status)
  );

  return (
    <ProtectedRoute allowedRoles={["PATIENT"]}>
      <AppShell
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "Patient"}`}
        breadcrumbSection="Patient Home"
        subtitle="Book conflict-free doctor slots, manage appointments, and track your live queue."
      >
        {/* 4-Column KPI Strip */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#667085]">
                Upcoming Visits
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#155EEF]">
                <CalendarCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-bold text-[#0B1F45]">
                {upcomingCount}
              </span>
              <Badge variant="primary">Active</Badge>
            </div>
            <p className="mt-2 text-xs text-[#667085]">
              {nextAppt
                ? `Next: ${nextAppt.appointmentDate} at ${nextAppt.slotTime} (#${nextAppt.serialNumber})`
                : "No upcoming appointment"}
            </p>
          </Card>

          <PlaceholderMetricCard
            label="Current Queue Serial"
            helper="Live polling connects in Phase 10"
            phaseBadge="Phase 10"
            icon={<Activity className="h-4 w-4" />}
          />

          <PlaceholderMetricCard
            label="Estimated Wait"
            helper="Calculated as people ahead × slot length"
            phaseBadge="Phase 10"
            icon={<Clock className="h-4 w-4" />}
          />

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#667085]">
                Cancellation Notices
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFFAEB] text-[#B54708]">
                <Bell className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-bold text-[#0B1F45]">
                {cancelledNotices}
              </span>
              <Badge variant={cancelledNotices > 0 ? "warning" : "outline"}>
                {cancelledNotices > 0 ? "Review" : "Clear"}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-[#667085]">
              Includes doctor unavailability notices
            </p>
          </Card>
        </section>

        {/* 8/4 Main Dashboard Grid */}
        <section className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <DoctorSlotsBrowser
              refreshTrigger={slotsRefreshTrigger}
              onSelectSlot={(doctor, date, slot) =>
                setPendingSlot({ doctor, date, slot })
              }
            />

            <PatientAppointmentsCard
              appointments={appointments}
              loading={loading}
              error={error}
              onRefresh={loadAppointments}
            />
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Live Queue Status</CardTitle>
                  <CardDescription>5-second automatic polling</CardDescription>
                </div>
                <Badge variant="teal">Phase 10</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-[#0B1F45] p-4 text-white">
                  <p className="text-xs text-[#EEF0FF]">Active Serial</p>
                  <p className="mt-1 font-mono text-2xl font-bold">
                    {nextAppt ? `#${nextAppt.serialNumber}` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-[#EEF0FF]/80">
                    {nextAppt
                      ? `Status: ${nextAppt.status} • ${nextAppt.doctor.user.name}`
                      : "Book an appointment and check in at reception to enter the queue."}
                  </p>
                </div>
              </CardContent>
            </Card>

            <PatientProfileCard />
          </div>
        </section>

        <ConfirmDialog
          open={Boolean(pendingSlot)}
          title="Confirm Appointment Booking"
          description={
            pendingSlot
              ? `Book ${pendingSlot.doctor.name} (${pendingSlot.doctor.specialty}) on ${pendingSlot.date} at ${pendingSlot.slot.slotTime} (Serial #${pendingSlot.slot.serialNumber})?`
              : ""
          }
          confirmLabel="Confirm Booking"
          loading={booking}
          onClose={() => {
            if (!booking) setPendingSlot(null);
          }}
          onConfirm={handleConfirmBooking}
        />
      </AppShell>
    </ProtectedRoute>
  );
}
