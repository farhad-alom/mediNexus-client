"use client";

import { useState } from "react";
import { AlertTriangle, CalendarCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

export interface AppointmentItem {
  id: string;
  appointmentDate: string;
  slotTime: string;
  serialNumber: number;
  status: "BOOKED" | "WAITING" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  cancellationReason: string | null;
  patient?: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  doctor: {
    id: string;
    specialty: string;
    branchName: string;
    slotMinutes?: number;
    user: { name: string };
  };
}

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

interface PatientAppointmentsCardProps {
  appointments: AppointmentItem[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
}

export function PatientAppointmentsCard({
  appointments,
  loading,
  error,
  onRefresh,
}: PatientAppointmentsCardProps) {
  const { toast } = useToast();
  const [tab, setTab] = useState<"UPCOMING" | "COMPLETED" | "CANCELLED">("UPCOMING");
  const [cancelTarget, setCancelTarget] = useState<AppointmentItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const upcoming = appointments.filter((a) =>
    ["BOOKED", "WAITING", "IN_PROGRESS"].includes(a.status)
  );
  const completed = appointments.filter((a) => a.status === "DONE");
  const cancelled = appointments.filter((a) => a.status === "CANCELLED");

  const visible =
    tab === "UPCOMING" ? upcoming : tab === "COMPLETED" ? completed : cancelled;

  async function handleConfirmCancel() {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      await apiFetch(`/appointments/${cancelTarget.id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled by patient" }),
      });
      setCancelTarget(null);
      await onRefresh();
      toast({
        title: "Appointment cancelled",
        description: "The slot has been released and is available again.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Cancellation failed",
        description:
          err instanceof ApiClientError ? err.message : "Could not cancel appointment.",
        variant: "error",
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>My Appointments</CardTitle>
          <CardDescription>
            View your serial numbers, cancellation notices, or cancel a BOOKED visit.
          </CardDescription>
        </div>
        <Badge variant="primary">{appointments.length} total</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "UPCOMING", label: `Upcoming (${upcoming.length})` },
              { key: "COMPLETED", label: `Completed (${completed.length})` },
              { key: "CANCELLED", label: `Cancelled (${cancelled.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === item.key
                  ? "bg-[#0B1F45] text-white"
                  : "border border-[#E4E7EC] bg-white text-[#667085] hover:text-[#0B1F45]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={onRefresh} />
        ) : visible.length === 0 ? (
          <EmptyState
            title={`No ${tab.toLowerCase()} appointments`}
            description="Select an available doctor slot above to book an appointment."
          />
        ) : (
          <div className="space-y-3">
            {visible.map((appt) => (
              <div
                key={appt.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 transition hover:border-[#155EEF]/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#155EEF]">
                        Serial #{appt.serialNumber}
                      </span>
                      <Badge variant={statusBadgeVariant(appt.status)}>
                        {appt.status}
                      </Badge>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-[#0B1F45]">
                      {appt.doctor.user.name} • {appt.doctor.specialty}
                    </p>
                    <p className="text-xs text-[#667085]">{appt.doctor.branchName}</p>
                  </div>

                  <div className="text-right">
                    <p className="flex items-center justify-end gap-1 font-mono text-xs font-semibold text-[#0B1F45]">
                      <CalendarCheck className="h-3.5 w-3.5 text-[#155EEF]" />
                      {appt.appointmentDate}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-semibold text-[#155EEF]">
                      {appt.slotTime}
                    </p>
                  </div>
                </div>

                {appt.status === "CANCELLED" && appt.cancellationReason && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#B42318]/25 bg-[#FEF3F2] px-3 py-2 text-xs text-[#7A271A]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong>Cancellation Notice:</strong> {appt.cancellationReason}
                    </span>
                  </div>
                )}

                {appt.status === "BOOKED" && (
                  <div className="flex justify-end border-t border-[#E4E7EC] pt-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCancelTarget(appt)}
                      className="gap-1 border-[#B42318]/40 text-[#B42318] hover:bg-[#FEF3F2]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Appointment
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(cancelTarget)}
          title="Cancel Appointment"
          description={
            cancelTarget
              ? `Cancel your ${cancelTarget.appointmentDate} (${cancelTarget.slotTime}) appointment with ${cancelTarget.doctor.user.name}?`
              : ""
          }
          confirmLabel="Confirm Cancellation"
          destructive
          loading={cancelling}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleConfirmCancel}
        />
      </CardContent>
    </Card>
  );
}
