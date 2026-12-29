"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clock, Stethoscope, Users } from "lucide-react";
import type { AppointmentItem } from "@/components/appointments/patient-appointments-card";
import { ReceptionistAppointmentsCard } from "@/components/appointments/receptionist-appointments-card";
import { AuditLogViewerCard } from "@/components/audit/audit-log-card";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { CreateDiagnosticOrderCard } from "@/components/diagnostics/create-diagnostic-order-card";
import {
  DoctorSlotsBrowser,
  type DoctorSlotItem,
  type DoctorSummary,
} from "@/components/doctors/doctor-slots-browser";
import { MarkUnavailableCard } from "@/components/doctors/mark-unavailable-card";
import { AppShell } from "@/components/layout/app-shell";
import { ReceptionistPatientSearch } from "@/components/patients/receptionist-patient-search";
import { ReceptionistQueueBoard } from "@/components/queue/receptionist-queue-board";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { PlaceholderMetricCard } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface PatientOption {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface PendingWalkInSlot {
  doctor: DoctorSummary;
  date: string;
  slot: DoctorSlotItem;
}

function getDhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function ReceptionistDashboardPage() {
  const { toast } = useToast();

  const [selectedDate, setSelectedDate] = useState(() => getDhakaToday());
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [apptsError, setApptsError] = useState<string | null>(null);
  const [slotsRefreshTrigger, setSlotsRefreshTrigger] = useState(0);
  const [pendingSlot, setPendingSlot] = useState<PendingWalkInSlot | null>(null);
  const [booking, setBooking] = useState(false);

  const loadAppointments = useCallback(async (date: string) => {
    setLoadingAppts(true);
    try {
      const res = await apiFetch<{ appointments: AppointmentItem[] }>(
        `/appointments?date=${encodeURIComponent(date)}`
      );
      setAppointments(res.data.appointments);
      setApptsError(null);
    } catch (err) {
      setApptsError(
        err instanceof ApiClientError ? err.message : "Failed to load appointments."
      );
    } finally {
      setLoadingAppts(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initPatients() {
      try {
        const res = await apiFetch<{ patients: PatientOption[] }>("/patients?limit=50");
        if (active && res.data.patients.length > 0) {
          setPatients(res.data.patients);
          setSelectedPatientId(res.data.patients[0].id);
        }
      } catch {
        // Non-blocking
      }
    }
    void initPatients();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ appointments: AppointmentItem[] }>(
          `/appointments?date=${encodeURIComponent(selectedDate)}`
        );
        if (active) {
          setAppointments(res.data.appointments);
          setApptsError(null);
        }
      } catch (err) {
        if (active) {
          setApptsError(
            err instanceof ApiClientError ? err.message : "Failed to load appointments."
          );
        }
      } finally {
        if (active) setLoadingAppts(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  async function handleConfirmBooking() {
    if (!pendingSlot || !selectedPatientId || booking) return;
    setBooking(true);
    try {
      const res = await apiFetch<{ appointment: AppointmentItem }>("/appointments", {
        method: "POST",
        body: JSON.stringify({
          patientId: selectedPatientId,
          doctorId: pendingSlot.doctor.id,
          appointmentDate: pendingSlot.date,
          slotTime: pendingSlot.slot.slotTime,
        }),
      });
      setPendingSlot(null);
      setSlotsRefreshTrigger((n) => n + 1);
      await loadAppointments(selectedDate);
      toast({
        title: `Appointment booked (Serial #${res.data.appointment.serialNumber})`,
        description: `${pendingSlot.doctor.name} • ${pendingSlot.date} ${pendingSlot.slot.slotTime}`,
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

  const bookedCount = appointments.filter((a) => a.status === "BOOKED").length;
  const waitingCount = appointments.filter((a) => a.status === "WAITING").length;

  return (
    <ProtectedRoute allowedRoles={["RECEPTIONIST"]}>
      <AppShell
        title="Receptionist Dashboard"
        breadcrumbSection="Front Desk"
        subtitle="Manage appointments, book slots for patients, and handle doctor unavailability."
      >
        {/* 4-Column KPI Strip */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#667085]">
                Appointments ({selectedDate})
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#155EEF]">
                <CalendarDays className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-heading text-2xl font-bold text-[#0B1F45]">
                {appointments.length}
              </span>
              <Badge variant="primary">{bookedCount} Booked</Badge>
            </div>
            <p className="mt-2 text-xs text-[#667085]">
              {waitingCount} currently waiting in queue
            </p>
          </Card>

          <PlaceholderMetricCard
            label="Check-In Queue"
            helper="Check-in action connects in Phase 10"
            phaseBadge="Phase 10"
            icon={<Users className="h-4 w-4" />}
          />

          <PlaceholderMetricCard
            label="Doctor Schedule"
            helper="Filter slots & mark unavailable below"
            phaseBadge="Active"
            icon={<Stethoscope className="h-4 w-4" />}
          />

          <Card className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#667085]">Timezone</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#006A62]">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-heading text-lg font-bold text-[#0B1F45]">
                Asia/Dhaka
              </span>
              <Badge variant="success">Active</Badge>
            </div>
            <p className="mt-2 text-xs text-[#667085]">Dhaka Main Branch</p>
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

            <ReceptionistAppointmentsCard
              appointments={appointments}
              date={selectedDate}
              onDateChange={setSelectedDate}
              loading={loadingAppts}
              error={apptsError}
              onRefresh={() => loadAppointments(selectedDate)}
            />

            <ReceptionistPatientSearch />
          </div>

          <div className="space-y-6 lg:col-span-4">
            <ReceptionistQueueBoard />
            <CreateDiagnosticOrderCard />
            <MarkUnavailableCard />
            <AuditLogViewerCard />
          </div>
        </section>

        <ConfirmDialog
          open={Boolean(pendingSlot)}
          title="Book Appointment for Patient"
          description={
            pendingSlot
              ? `Assign ${pendingSlot.doctor.name} on ${pendingSlot.date} at ${pendingSlot.slot.slotTime} (Serial #${pendingSlot.slot.serialNumber}).`
              : ""
          }
          confirmLabel="Confirm Booking"
          loading={booking}
          onClose={() => {
            if (!booking) setPendingSlot(null);
          }}
          onConfirm={handleConfirmBooking}
        >
          <div>
            <label
              htmlFor="recep-book-patient"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Select Patient
            </label>
            <select
              id="recep-book-patient"
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          </div>
        </ConfirmDialog>
      </AppShell>
    </ProtectedRoute>
  );
}
