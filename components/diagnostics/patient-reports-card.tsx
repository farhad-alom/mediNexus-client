"use client";

import { useEffect, useState } from "react";
import { Eye, FileCheck2, Lock } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  PrintableReportModal,
  type PrintableReportData,
} from "@/components/diagnostics/printable-report-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch } from "@/lib/api";

interface PatientReport {
  id: string;
  orderCode: string;
  resultText: string | null;
  approvedAt: string | null;
  test: { code: string; name: string; sampleType?: string };
  approvedBy: { name: string } | null;
  collectedBy?: { name: string } | null;
}

export function PatientReportsCard() {
  const { user } = useAuth();
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState<PrintableReportData | null>(null);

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
          <CardTitle>My Diagnostic Reports</CardTitle>
          <CardDescription>Doctor-approved READY reports only</CardDescription>
        </div>
        <Badge variant="success">
          <Lock className="h-3 w-3" />
          Patient-Only
        </Badge>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No ready reports yet"
            description="Unapproved reports remain locked until a doctor signs off."
          />
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="space-y-2 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#155EEF]">
                    {r.orderCode}
                  </span>
                  <Badge variant="success">
                    <FileCheck2 className="h-3 w-3" />
                    Approved &amp; Verified
                  </Badge>
                </div>
                <p className="font-heading text-sm font-bold text-[#0B1F45]">
                  {r.test.name}
                </p>
                {r.resultText && (
                  <p className="text-xs text-[#172B4D]">{r.resultText}</p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#667085]">
                    {r.approvedBy ? `Verified by ${r.approvedBy.name}` : "Verified"}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPreview({
                        orderCode: r.orderCode,
                        testName: r.test.name,
                        testCode: r.test.code,
                        sampleType: r.test.sampleType,
                        patientName: user?.name ?? "Patient",
                        resultText: r.resultText,
                        approvedByName: r.approvedBy?.name,
                        approvedAt: r.approvedAt,
                        collectedByName: r.collectedBy?.name,
                      })
                    }
                    className="gap-1 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Print Preview
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <PrintableReportModal report={preview} onClose={() => setPreview(null)} />
      </CardContent>
    </Card>
  );
}
