"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface ReportItem {
  id: string;
  orderCode: string;
  status: "PENDING_SAMPLE" | "PROCESSING" | "AWAITING_APPROVAL" | "READY";
  resultText: string | null;
  patient: { id: string; name: string };
  test: { code: string; name: string };
}

export function DoctorReportsApprovalCard() {
  const { toast } = useToast();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    try {
      const res = await apiFetch<{ orders: ReportItem[] }>(
        "/diagnostics/orders?status=AWAITING_APPROVAL"
      );
      setReports(res.data.orders);
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiFetch<{ orders: ReportItem[] }>(
          "/diagnostics/orders?status=AWAITING_APPROVAL"
        );
        if (active) setReports(res.data.orders);
      } catch {
        // Non-blocking
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleApprove(id: string) {
    if (approvingId) return;
    setApprovingId(id);
    try {
      await apiFetch(`/diagnostics/orders/${id}/approve`, { method: "POST" });
      await loadReports();
      toast({
        title: "Report approved & released",
        description: "Status updated to READY and visible to patient.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Approval failed",
        description: err instanceof ApiClientError ? err.message : "Could not approve.",
        variant: "error",
      });
    } finally {
      setApprovingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Diagnostic Report Review &amp; Approval</CardTitle>
          <CardDescription>
            Only authorized doctors can approve reports to READY
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success">
            <ShieldCheck className="h-3 w-3" />
            RBAC: Authorized Reviewer
          </Badge>
          <Badge variant="teal">
            <FileCheck2 className="h-3 w-3" />
            {reports.length} awaiting
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : reports.length === 0 ? (
          <EmptyState
            title="No reports awaiting approval"
            description="Lab results submitted by technicians will appear here for sign-off."
          />
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#155EEF]/30 bg-[#F7F9FC] p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#155EEF]">
                      {r.orderCode}
                    </span>
                    <Badge variant="teal">AWAITING_APPROVAL</Badge>
                  </div>
                  <p className="font-heading text-sm font-bold text-[#0B1F45]">
                    {r.patient.name} • {r.test.name}
                  </p>
                  {r.resultText && (
                    <p className="rounded-lg border border-[#E4E7EC] bg-white px-3 py-2 font-mono text-xs text-[#172B4D]">
                      {r.resultText}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  size="sm"
                  disabled={approvingId === r.id}
                  onClick={() => handleApprove(r.id)}
                  className="gap-1.5 bg-[#067647] text-white hover:bg-[#054F31]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {approvingId === r.id ? "Approving..." : "Approve & Release to Patient"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
