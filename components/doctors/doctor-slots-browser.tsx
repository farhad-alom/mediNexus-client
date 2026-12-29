"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Calendar, Clock, Search } from "lucide-react";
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

function getDoctorInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s*/i, "").trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

interface DoctorSlotsBrowserProps {
  refreshTrigger?: number;
  onSelectSlot?: (doctor: DoctorSummary, date: string, slot: DoctorSlotItem) => void;
}

export function DoctorSlotsBrowser({
  refreshTrigger = 0,
  onSelectSlot,
}: DoctorSlotsBrowserProps) {
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("ALL");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(() => getDhakaToday());
  const [selectedSlotTime, setSelectedSlotTime] = useState<string | null>(null);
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
      setSelectedSlotTime(null);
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
  }, [selectedDoctorId, selectedDate, refreshTrigger]);

  const specialties = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.specialty))).sort();
    return unique;
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSpecialty =
        specialtyFilter === "ALL" || doc.specialty === specialtyFilter;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q);
      return matchesSpecialty && matchesQuery;
    });
  }, [doctors, searchQuery, specialtyFilter]);

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) ?? null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Find a Specialist &amp; Inspect Slots</CardTitle>
          <CardDescription>
            Browse doctors by specialty and inspect open time slots in Asia/Dhaka time.
          </CardDescription>
        </div>
        <Badge variant="teal">Asia/Dhaka</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadingDoctors ? (
          <LoadingSkeleton rows={3} />
        ) : error && doctors.length === 0 ? (
          <ErrorState message={error} />
        ) : doctors.length === 0 ? (
          <EmptyState
            title="No active doctors found"
            description="No doctors are currently configured."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left: Search + Doctor Cards (matches Stitch Phase 08 Discovery) */}
            <div className="space-y-3 xl:col-span-7">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                  <input
                    type="search"
                    aria-label="Search doctor or specialty"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search doctor or specialty (e.g. Cardiology)..."
                    className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2 pr-3 pl-9 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                  />
                </div>
                <select
                  aria-label="Filter by specialty"
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                  className="rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                >
                  <option value="ALL">All Specialties</option>
                  {specialties.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              {filteredDoctors.length === 0 ? (
                <EmptyState
                  title="No doctors match your filter"
                  description="Try clearing the search query or selecting All Specialties."
                />
              ) : (
                <div className="space-y-3">
                  {filteredDoctors.map((doc, index) => {
                    const isSelected = doc.id === selectedDoctorId;
                    const avatarColor =
                      index % 2 === 0 ? "bg-[#0B1F45]" : "bg-[#006A62]";
                    return (
                      <div
                        key={doc.id}
                        onClick={() => setSelectedDoctorId(doc.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedDoctorId(doc.id);
                          }
                        }}
                        className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border p-4 transition ${
                          isSelected
                            ? "border-[#155EEF] bg-[#EAF2FF]/35 ring-1 ring-[#155EEF]"
                            : "border-[#E4E7EC] bg-white hover:border-[#155EEF]/50"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarColor}`}
                          >
                            {getDoctorInitials(doc.name)}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="primary">{doc.specialty}</Badge>
                              <Badge variant="success">
                                {doc.workStartTime}–{doc.workEndTime}
                              </Badge>
                            </div>
                            <p className="mt-1 font-heading text-sm font-bold text-[#0B1F45]">
                              {doc.name}
                            </p>
                            <p className="text-xs text-[#667085]">
                              {doc.branchName} • {doc.slotMinutes}-min consultation slot
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            isSelected
                              ? "bg-[#155EEF] text-white"
                              : "border border-[#D0D5DD] bg-white text-[#0B1F45]"
                          }`}
                        >
                          {isSelected ? "Selected" : "View Slots"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Selected Doctor Date & Time Slots Panel */}
            <div className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4 xl:col-span-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E7EC] pb-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#155EEF]">
                    Available Appointment Slots
                  </p>
                  <p className="font-heading text-base font-bold text-[#0B1F45]">
                    {selectedDoctor?.name ?? "Select a doctor"}
                  </p>
                  <p className="text-xs text-[#667085]">
                    {selectedDoctor?.branchName ?? "Dhaka Main Branch"}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <label
                  htmlFor="slot-date-input"
                  className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0B1F45]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#155EEF]" />
                  Select Date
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

              <div className="mt-4">
                {loadingSlots ? (
                  <LoadingSkeleton rows={2} />
                ) : slotsData?.isUnavailable ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#B54708]/40 bg-[#FFFAEB] p-3.5"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B54708]" />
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
                    description="Choose another working date to inspect slots."
                  />
                ) : slotsData ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#0B1F45]">
                      Select Time Slot ({slotsData.slots.filter((s) => s.available).length}{" "}
                      open)
                    </p>
                    <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                      {slotsData.slots.map((slot) => {
                        const active = selectedSlotTime === slot.slotTime;
                        return (
                          <button
                            key={slot.slotTime}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => {
                              setSelectedSlotTime(slot.slotTime);
                              onSelectSlot?.(slotsData.doctor, slotsData.date, slot);
                            }}
                            className={`flex flex-col items-center rounded-lg border px-2 py-2 text-xs transition ${
                              !slot.available
                                ? "cursor-not-allowed border-[#E4E7EC] bg-[#F1F5F9] text-[#667085] opacity-65"
                                : active
                                  ? "border-[#155EEF] bg-[#155EEF] text-white shadow-xs"
                                  : "border-[#D0D5DD] bg-white text-[#0B1F45] hover:border-[#155EEF] hover:bg-[#EAF2FF]"
                            }`}
                          >
                            <span className="flex items-center gap-1 font-mono font-semibold">
                              <Clock className="h-3 w-3" />
                              {slot.slotTime}
                            </span>
                            <span className="mt-0.5 text-[10px] opacity-85">
                              {slot.available
                                ? `Serial #${slot.serialNumber}`
                                : slot.reason}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
