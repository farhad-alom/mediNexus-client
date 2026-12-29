"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { DoctorSummary } from "@/components/doctors/doctor-slots-browser";

function getDhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function MarkUnavailableCard() {
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(() => getDhakaToday());
  const [reason, setReason] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ doctors: DoctorSummary[] }>("/doctors");
        if (active && res.data.doctors.length > 0) {
          setDoctors(res.data.doctors);
          setDoctorId(res.data.doctors[0].id);
        }
      } catch {
        // Handled by parent or empty state
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!doctorId || !date || reason.trim().length < 3) {
      toast({
        title: "Missing required fields",
        description: "Select a doctor, date, and provide a reason (min 3 chars).",
        variant: "warning",
      });
      return;
    }
    setConfirmOpen(true);
  }

  async function handleConfirm() {
    setSubmitting(true);
    try {
      const res = await apiFetch<{ cancelledCount: number }>(
        `/doctors/${doctorId}/unavailability`,
        {
          method: "POST",
          body: JSON.stringify({ date, reason: reason.trim() }),
        }
      );
      setConfirmOpen(false);
      setReason("");
      toast({
        title: "Doctor marked unavailable",
        description: `${res.data.cancelledCount} active appointment(s) cancelled with notice.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Could not mark unavailable",
        description:
          err instanceof ApiClientError ? err.message : "Operation failed.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Mark Doctor Unavailable</CardTitle>
          <CardDescription>
            Cancels BOOKED &amp; WAITING appointments with reason and blocks new
            bookings.
          </CardDescription>
        </div>
        <Badge variant="warning">
          <AlertTriangle className="h-3 w-3" />
          Receptionist
        </Badge>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleFormSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="unavail-doctor"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Doctor
            </label>
            <select
              id="unavail-doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
            >
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.specialty})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="unavail-date"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Date (Asia/Dhaka)
            </label>
            <input
              id="unavail-date"
              type="date"
              required
              min={getDhakaToday()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
            />
          </div>

          <div>
            <label
              htmlFor="unavail-reason"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Cancellation / Leave Reason
            </label>
            <textarea
              id="unavail-reason"
              required
              minLength={3}
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Emergency surgery duty"
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
            />
          </div>

          <Button
            type="submit"
            disabled={doctors.length === 0}
            className="w-full bg-[#B54708] text-white hover:bg-[#7A2E0E]"
          >
            Mark Unavailable &amp; Cancel Visits
          </Button>
        </form>

        <ConfirmDialog
          open={confirmOpen}
          title="Confirm Doctor Unavailability"
          description={`Marking this doctor unavailable on ${date} will automatically cancel all BOOKED and WAITING appointments for that date.`}
          confirmLabel="Confirm & Cancel Visits"
          destructive
          loading={submitting}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
        />
      </CardContent>
    </Card>
  );
}
