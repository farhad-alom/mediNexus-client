"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { AppointmentItem } from "@/components/appointments/patient-appointments-card";

export function DoctorAppointmentsCard() {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ appointments: AppointmentItem[] }>("/appointments");
        if (active) setAppointments(res.data.appointments);
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load today's appointments."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Today&apos;s Scheduled Patients</CardTitle>
          <CardDescription>
            Ordered by serial number (Asia/Dhaka). Queue actions connect in Phase 10.
          </CardDescription>
        </div>
        <Badge variant="primary">{appointments.length} today</Badge>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} />
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments scheduled today"
            description="New bookings for today will appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E4E7EC]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E7EC] bg-[#F7F9FC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Serial / Time</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] bg-white">
                {appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono text-xs">
                      <span className="font-bold text-[#155EEF]">
                        #{appt.serialNumber}
                      </span>{" "}
                      • {appt.slotTime}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#0B1F45]">
                      {appt.patient?.name ?? "Patient"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{appt.status}</Badge>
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
