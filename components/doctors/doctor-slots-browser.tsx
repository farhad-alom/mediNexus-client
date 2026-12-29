"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Calendar, Clock, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch, ApiClientError } from "@/lib/api";

export interface DoctorSummary {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  branchName: string;
  slotMinutes: number;
  workStartTime: string;
  workEndTime: string;
  workingDays: number[];
}

export interface DoctorSlotItem {
  slotTime: string;
  serialNumber: number;
  available: boolean;
  reason?: "BOOKED" | "PAST" | "UNAVAILABLE" | "OFF_DAY";
}

interface DoctorSlotsResponse {
  doctor: DoctorSummary;
  date: string;
  isWorkingDay: boolean;
  isUnavailable: boolean;
  unavailabilityReason: string | null;
  slots: DoctorSlotItem[];
}

function getDhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

interface DoctorSlotsBrowserProps {
  onSelectSlot?: (doctor: DoctorSummary, date: string, slot: DoctorSlotItem) => void;
}

export function DoctorSlotsBrowser({ onSelectSlot }: DoctorSlotsBrowserProps) {
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(() => getDhakaToday());
  const [slotsData, setSlotsData] = useState<DoctorSlotsResponse | null>(null);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      try {
        const res = await apiFetch<{ doctors: DoctorSummary[] }>("/doctors");
        if (!active) return;
        setDoctors(res.data.doctors);
        if (res.data.doctors.length > 0) {
          setSelectedDoctorId(res.data.doctors[0].id);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Failed to load doctors."
        );
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    void loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedDoctorId || !selectedDate) return;
    let active = true;

    async function loadSlots() {
      setLoadingSlots(true);
      try {
        const res = await apiFetch<DoctorSlotsResponse>(
          `/doctors/${selectedDoctorId}/slots?date=${encodeURIComponent(selectedDate)}`
        );
        if (active) {
          setSlotsData(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError ? err.message : "Failed to load doctor slots."
          );
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    }

    void loadSlots();
    return () => {
      active = false;
    };
  }, [selectedDoctorId, selectedDate]);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Doctors &amp; Available Slots</CardTitle>
          <CardDescription>
            Select a doctor and date (Asia/Dhaka) to inspect open time slots.
          </CardDescription>
        </div>
        <Badge variant="teal">Asia/Dhaka</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadingDoctors ? (
          <LoadingSkeleton rows={2} />
        ) : error && doctors.length === 0 ? (
          <ErrorState message={error} />
        ) : doctors.length === 0 ? (
          <EmptyState
            title="No active doctors found"
            description="No doctors are currently configured."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="slot-doctor-select"
                  className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0B1F45]"
                >
                  <Stethoscope className="h-3.5 w-3.5 text-[#155EEF]" />
                  Doctor
                </label>
                <select
                  id="slot-doctor-select"
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — {doc.specialty} ({doc.slotMinutes}m)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="slot-date-input"
                  className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0B1F45]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                  Appointment Date
                </label>
                <input
                  id="slot-date-input"
                  type="date"
                  min={getDhakaToday()}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>
            </div>

            {loadingSlots ? (
              <LoadingSkeleton rows={2} />
            ) : slotsData?.isUnavailable ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-[#B54708]/40 bg-[#FFFAEB] p-4"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B54708]" />
                <div>
                  <p className="text-xs font-semibold text-[#7A2E0E]">
                    Doctor Unavailable on {slotsData.date}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A2E0E]">
                    Reason: {slotsData.unavailabilityReason}
                  </p>
                </div>
              </div>
            ) : slotsData && !slotsData.isWorkingDay ? (
              <EmptyState
                title="Doctor is off on this day"
                description="Please select another working date to view available slots."
              />
            ) : slotsData ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {slotsData.slots.map((slot) => (
                  <button
                    key={slot.slotTime}
                    type="button"
                    disabled={!slot.available}
                    onClick={() =>
                      onSelectSlot?.(slotsData.doctor, slotsData.date, slot)
                    }
                    className={`flex flex-col items-center rounded-lg border px-2.5 py-2 text-xs transition ${
                      slot.available
                        ? "border-[#155EEF]/30 bg-[#EAF2FF]/50 text-[#002979] hover:border-[#155EEF] hover:bg-[#155EEF] hover:text-white"
                        : "cursor-not-allowed border-[#E4E7EC] bg-[#F1F5F9] text-[#667085] opacity-70"
                    }`}
                  >
                    <span className="flex items-center gap-1 font-mono font-semibold">
                      <Clock className="h-3 w-3" />
                      {slot.slotTime}
                    </span>
                    <span className="mt-0.5 text-[10px]">
                      {slot.available ? `Serial #${slot.serialNumber}` : slot.reason}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
