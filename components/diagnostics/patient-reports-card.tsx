"use client";

import { useEffect, useState } from "react";
import { FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch } from "@/lib/api";

interface PatientReport {
  id: string;
  orderCode: string;
  resultText: string | null;
  approvedAt: string | null;
  test: { code: string; name: string };
  approvedBy: { name: string } | null;
}

export function PatientReportsCard() {
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ orders: PatientReport[] }>("/diagnostics/orders");
        if (active) setReports(res.data.orders);
      } catch {
        // Non-blocking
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
          <CardTitle>My Ready Lab Reports</CardTitle>
          <CardDescription>Doctor-approved diagnostic results</CardDescription>
        </div>
        <Badge variant="success">
          <FileCheck2 className="h-3 w-3" />
          {reports.length} ready
        </Badge>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No ready reports yet"
            description="Only doctor-approved READY reports appear here."
          />
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#155EEF]">
                    {r.orderCode}
                  </span>
                  <Badge variant="success">READY</Badge>
                </div>
                <p className="mt-1 font-heading text-sm font-bold text-[#0B1F45]">
                  {r.test.name}
                </p>
                {r.resultText && (
                  <p className="mt-1 text-xs text-[#172B4D]">{r.resultText}</p>
                )}
                {r.approvedBy && (
                  <p className="mt-1 text-[11px] text-[#667085]">
                    Approved by {r.approvedBy.name}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
