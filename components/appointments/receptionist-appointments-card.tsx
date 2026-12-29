"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import type { AppointmentItem } from "@/components/appointments/patient-appointments-card";

function statusBadgeVariant(status: AppointmentItem["status"]) {
  switch (status) {
    case "BOOKED":
      return "primary" as const;
    case "WAITING":
      return "warning" as const;
    case "IN_PROGRESS":
      return "teal" as const;
    case "DONE":
      return "success" as const;
    case "CANCELLED":
      return "error" as const;
  }
}

interface ReceptionistAppointmentsCardProps {
  appointments: AppointmentItem[];
  date: string;
  onDateChange: (date: string) => void;
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
}

export function ReceptionistAppointmentsCard({
  appointments,
  date,
  onDateChange,
  loading,
  error,
  onRefresh,
}: ReceptionistAppointmentsCardProps) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filtered =
    statusFilter === "ALL"
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Appointment Schedule &amp; Check-In</CardTitle>
          <CardDescription>
            View appointments by date and monitor statuses (Asia/Dhaka).
          </CardDescription>
        </div>
        <input
          type="date"
          aria-label="Filter appointments by date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F45]"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "BOOKED", "WAITING", "IN_PROGRESS", "DONE", "CANCELLED"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-[#0B1F45] text-white"
                    : "border border-[#E4E7EC] bg-white text-[#667085] hover:text-[#0B1F45]"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={onRefresh} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No appointments for this filter"
            description="Select another date or book a new appointment for a patient."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E4E7EC]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E7EC] bg-[#F7F9FC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Time / Serial</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] bg-white">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-[#0B1F45]">
                        {appt.slotTime}
                      </p>
                      <p className="font-mono text-[11px] text-[#155EEF]">
                        Serial #{appt.serialNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0B1F45]">
                        {appt.patient?.name ?? "Patient"}
                      </p>
                      <p className="text-xs text-[#667085]">
                        {appt.patient?.phone ?? appt.patient?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#0B1F45]">
                        {appt.doctor.user.name}
                      </p>
                      <p className="text-xs text-[#667085]">{appt.doctor.specialty}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusBadgeVariant(appt.status)}>
                        {appt.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
