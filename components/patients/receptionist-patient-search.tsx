"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch, ApiClientError } from "@/lib/api";

interface PatientRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export function ReceptionistPatientSearch() {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchPatients(searchTerm: string) {
    setLoading(true);
    setError(null);
    try {
      const qs = searchTerm.trim()
        ? `?search=${encodeURIComponent(searchTerm.trim())}`
        : "";
      const res = await apiFetch<{ patients: PatientRecord[] }>(`/patients${qs}`);
      setPatients(res.data.patients);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to search patients."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await apiFetch<{ patients: PatientRecord[] }>("/patients");
        if (!active) return;
        setPatients(res.data.patients);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Failed to search patients."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    void fetchPatients(query);
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Patient Registry &amp; Lookup</CardTitle>
          <CardDescription>
            Search registered patients by full name, email, or phone (+880).
          </CardDescription>
        </div>
        <Badge variant="primary">{patients.length} patients</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085]" />
            <input
              type="search"
              aria-label="Search patients"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, or phone (+880)..."
              className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2 pr-3 pl-9 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
            />
          </div>
          <Button type="submit" className="bg-[#155EEF] text-white hover:bg-[#0B1F45]">
            Search
          </Button>
        </form>

        {/* Safe Directory Privacy Banner (matches Stitch Phase 07) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] px-3.5 py-2 text-xs">
          <span className="font-medium text-[#0B1F45]">
            Safe Directory View — Clinical notes are hidden in directory rows
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#067647]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy Protected
          </span>
        </div>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchPatients(query)} />
        ) : patients.length === 0 ? (
          <EmptyState
            title="No matching patients"
            description="Try a different name, email, or phone number."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E4E7EC]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E7EC] bg-[#F7F9FC] text-xs font-semibold text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Patient ID</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] bg-white">
                {patients.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#155EEF]">
                      {p.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0B1F45]">{p.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#667085]">
                      {p.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#667085]">{p.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Verified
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
