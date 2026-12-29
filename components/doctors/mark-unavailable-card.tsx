"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, CalendarOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";
import type { DoctorSummary } from "@/components/doctors/doctor-slots-browser";

interface UnavailabilityItem {
  id: string;
  date: string;
  reason: string;
  doctor: {
    specialty: string;
    user: { name: string };
  };
}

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
  const [unavailabilities, setUnavailabilities] = useState<UnavailabilityItem[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(() => getDhakaToday());
  const [reason, setReason] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadUnavailabilities = useCallback(async () => {
    try {
      const res = await apiFetch<{ unavailabilities: UnavailabilityItem[] }>(
        "/doctors/unavailabilities"
      );
      setUnavailabilities(res.data.unavailabilities);
    } catch {
      // Non-blocking
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [docRes, unavailRes] = await Promise.all([
          apiFetch<{ doctors: DoctorSummary[] }>("/doctors"),
          apiFetch<{ unavailabilities: UnavailabilityItem[] }>(
            "/doctors/unavailabilities"
          ),
        ]);
        if (!active) return;
        if (docRes.data.doctors.length > 0) {
          setDoctors(docRes.data.doctors);
          setDoctorId(docRes.data.doctors[0].id);
        }
        setUnavailabilities(unavailRes.data.unavailabilities);
      } catch {
        // Handled gracefully
      }
    }
    void init();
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
      await loadUnavailabilities();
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
          <CardTitle>Doctor Leave &amp; Unavailability</CardTitle>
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
      <CardContent className="space-y-5">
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
            className="w-full gap-1.5 bg-[#B54708] text-white hover:bg-[#7A2E0E]"
          >
            <CalendarOff className="h-4 w-4" />
            Mark Unavailable &amp; Cancel Visits
          </Button>
        </form>

        {/* Upcoming Leave & Blocked Dates (matches Stitch Phase 08) */}
        <div className="space-y-2 border-t border-[#E4E7EC] pt-4">
          <p className="text-xs font-semibold text-[#0B1F45]">
            Upcoming Blocked Dates
          </p>
          {unavailabilities.length === 0 ? (
            <p className="text-xs text-[#667085]">
              No upcoming doctor unavailabilities recorded.
            </p>
          ) : (
            <div className="space-y-2">
              {unavailabilities.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#0B1F45]">
                      {item.doctor.user.name} • {item.date}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#667085]">
                      {item.reason}
                    </p>
                  </div>
                  <Badge variant="warning" className="shrink-0">
                    Blocked
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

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
