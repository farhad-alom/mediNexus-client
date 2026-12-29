"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FileText, FlaskConical, Plus } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface DiagnosticTest {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string | null;
  sampleType: string;
  price: number;
  isActive: boolean;
}

interface DiagnosticOrder {
  id: string;
  orderCode: string;
  status: "PENDING_SAMPLE" | "PROCESSING" | "AWAITING_APPROVAL" | "READY";
  sampleCollectedAt: string | null;
  resultText: string | null;
  notes: string | null;
  createdAt: string;
  patient: { id: string; name: string; email: string; phone: string | null };
  test: DiagnosticTest;
}

function statusVariant(status: DiagnosticOrder["status"]) {
  switch (status) {
    case "PENDING_SAMPLE":
      return "warning" as const;
    case "PROCESSING":
      return "primary" as const;
    case "AWAITING_APPROVAL":
      return "teal" as const;
    case "READY":
      return "success" as const;
  }
}

export default function LabDashboardPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<DiagnosticOrder[]>([]);
  const [tests, setTests] = useState<DiagnosticTest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Result entry dialog state
  const [submitTarget, setSubmitTarget] = useState<DiagnosticOrder | null>(null);
  const [resultText, setResultText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Add test form state
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Hematology");
  const [sampleType, setSampleType] = useState("EDTA Whole Blood");
  const [price, setPrice] = useState("500");
  const [creatingTest, setCreatingTest] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [ordersRes, testsRes] = await Promise.all([
        apiFetch<{ orders: DiagnosticOrder[] }>("/diagnostics/orders"),
        apiFetch<{ tests: DiagnosticTest[] }>("/diagnostics/tests?includeInactive=true"),
      ]);
      setOrders(ordersRes.data.orders);
      setTests(testsRes.data.tests);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load lab queue."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [ordersRes, testsRes] = await Promise.all([
          apiFetch<{ orders: DiagnosticOrder[] }>("/diagnostics/orders"),
          apiFetch<{ tests: DiagnosticTest[] }>("/diagnostics/tests?includeInactive=true"),
        ]);
        if (!active) return;
        setOrders(ordersRes.data.orders);
        setTests(testsRes.data.tests);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Failed to load lab queue."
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

  async function handleCollectSample(orderId: string) {
    try {
      await apiFetch(`/diagnostics/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "PROCESSING" }),
      });
      await loadData();
      toast({
        title: "Sample collected",
        description: "Order moved to PROCESSING.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof ApiClientError ? err.message : "Action failed.",
        variant: "error",
      });
    }
  }

  async function handleSubmitResult() {
    if (!submitTarget || !resultText.trim()) return;
    setSubmitting(true);
    try {
      await apiFetch(`/diagnostics/orders/${submitTarget.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "AWAITING_APPROVAL",
          resultText: resultText.trim(),
        }),
      });
      setSubmitTarget(null);
      setResultText("");
      await loadData();
      toast({
        title: "Submitted for Doctor Approval",
        description: "Only a doctor can approve and release the report to the patient.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Submission failed",
        description: err instanceof ApiClientError ? err.message : "Action failed.",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateTest(e: FormEvent) {
    e.preventDefault();
    setCreatingTest(true);
    try {
      await apiFetch("/diagnostics/tests", {
        method: "POST",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          category: category.trim(),
          sampleType: sampleType.trim(),
          price: Number(price),
        }),
      });
      setCode("");
      setName("");
      await loadData();
      toast({
        title: "Diagnostic test added",
        description: "New test added to catalog.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Failed to add test",
        description: err instanceof ApiClientError ? err.message : "Action failed.",
        variant: "error",
      });
    } finally {
      setCreatingTest(false);
    }
  }

  const pendingCount = orders.filter((o) => o.status === "PENDING_SAMPLE").length;
  const processingCount = orders.filter((o) => o.status === "PROCESSING").length;
  const awaitingCount = orders.filter((o) => o.status === "AWAITING_APPROVAL").length;
  const readyCount = orders.filter((o) => o.status === "READY").length;

  const filteredOrders =
    statusFilter === "ALL" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <ProtectedRoute allowedRoles={["LAB_STAFF"]}>
      <AppShell
        title="Lab Technician Work Queue"
        breadcrumbSection="Diagnostics & Lab"
        subtitle="Manage sample collection, enter test results, and maintain the diagnostic catalog."
      >
        {/* 4-Column KPI Strip (Stitch p-11) */}
        <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs font-medium text-[#667085]">Pending Sample</p>
            <p className="mt-2 font-heading text-2xl font-bold text-[#B54708]">
              {pendingCount}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium text-[#667085]">In Processing</p>
            <p className="mt-2 font-heading text-2xl font-bold text-[#155EEF]">
              {processingCount}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium text-[#667085]">Awaiting Doctor Approval</p>
            <p className="mt-2 font-heading text-2xl font-bold text-[#006A62]">
              {awaitingCount}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium text-[#667085]">Ready / Approved</p>
            <p className="mt-2 font-heading text-2xl font-bold text-[#067647]">
              {readyCount}
            </p>
          </Card>
        </section>

        <section className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Lab Work Queue */}
          <Card className="lg:col-span-8">
            <CardHeader>
              <div>
                <CardTitle>Sample Tracking &amp; Work Queue</CardTitle>
                <CardDescription>
                  PENDING_SAMPLE → PROCESSING → AWAITING_APPROVAL
                </CardDescription>
              </div>
              <Badge variant="primary">{orders.length} orders</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    "ALL",
                    "PENDING_SAMPLE",
                    "PROCESSING",
                    "AWAITING_APPROVAL",
                    "READY",
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      statusFilter === st
                        ? "bg-[#0B1F45] text-white"
                        : "border border-[#E4E7EC] bg-white text-[#667085] hover:text-[#0B1F45]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {loading ? (
                <LoadingSkeleton rows={3} />
              ) : error ? (
                <ErrorState message={error} onRetry={loadData} />
              ) : filteredOrders.length === 0 ? (
                <EmptyState
                  title="No diagnostic orders in this status"
                  description="Orders created by Receptionists or Doctors will appear here."
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#E4E7EC]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E4E7EC] bg-[#F7F9FC] text-xs font-semibold text-[#667085]">
                      <tr>
                        <th className="px-4 py-3">Order &amp; Patient</th>
                        <th className="px-4 py-3">Test / Specimen</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E7EC] bg-white">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-[#F7F9FC]">
                          <td className="px-4 py-3">
                            <p className="font-mono text-xs font-semibold text-[#155EEF]">
                              {order.orderCode}
                            </p>
                            <p className="font-semibold text-[#0B1F45]">
                              {order.patient.name}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-[#0B1F45]">
                              {order.test.name}
                            </p>
                            <p className="text-xs text-[#667085]">
                              {order.test.sampleType}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={statusVariant(order.status)}>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {order.status === "PENDING_SAMPLE" ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleCollectSample(order.id)}
                                className="bg-[#155EEF] text-white hover:bg-[#0B1F45]"
                              >
                                Collect Sample
                              </Button>
                            ) : order.status === "PROCESSING" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSubmitTarget(order);
                                  setResultText(order.resultText ?? "");
                                }}
                              >
                                Enter Result
                              </Button>
                            ) : (
                              <span className="text-xs text-[#667085]">
                                {order.status === "AWAITING_APPROVAL"
                                  ? "Awaiting Doctor"
                                  : "Released"}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right: Test Catalog & Add Test Form */}
          <div className="space-y-6 lg:col-span-4">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Add Diagnostic Test</CardTitle>
                  <CardDescription>Expand the lab test catalog</CardDescription>
                </div>
                <Badge variant="teal">
                  <FlaskConical className="h-3 w-3" />
                  {tests.length} tests
                </Badge>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTest} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Code (e.g. TSH-05)"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="Price (BDT)"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Test Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Sample Type"
                      value={sampleType}
                      onChange={(e) => setSampleType(e.target.value)}
                      className="rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={creatingTest}
                    className="w-full gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
                  >
                    <Plus className="h-4 w-4" />
                    {creatingTest ? "Adding..." : "Add Test"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Catalog</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {tests.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0B1F45]">{t.name}</p>
                      <p className="font-mono text-[11px] text-[#667085]">
                        {t.code} • {t.category}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#0B1F45]">
                      ৳{t.price}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <ConfirmDialog
          open={Boolean(submitTarget)}
          title="Submit Lab Result for Approval"
          description={
            submitTarget
              ? `Enter diagnostic result for ${submitTarget.orderCode} (${submitTarget.test.name}).`
              : ""
          }
          confirmLabel="Submit for Doctor Approval"
          loading={submitting}
          onClose={() => {
            if (!submitting) setSubmitTarget(null);
          }}
          onConfirm={handleSubmitResult}
        >
          <div>
            <label
              htmlFor="lab-result-text"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0B1F45]"
            >
              <FileText className="h-3.5 w-3.5 text-[#155EEF]" />
              Result Summary
            </label>
            <textarea
              id="lab-result-text"
              rows={3}
              required
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              placeholder="e.g. Hemoglobin 13.8 g/dL — Within reference range"
              className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-sm text-[#172B4D]"
            />
          </div>
        </ConfirmDialog>
      </AppShell>
    </ProtectedRoute>
  );
}
