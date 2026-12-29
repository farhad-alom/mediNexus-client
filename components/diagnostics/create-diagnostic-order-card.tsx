"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FlaskConical, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface PatientOption {
  id: string;
  name: string;
  email: string;
}

interface TestOption {
  id: string;
  code: string;
  name: string;
  price: number;
}

export function CreateDiagnosticOrderCard() {
  const { toast } = useToast();
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [tests, setTests] = useState<TestOption[]>([]);
  const [patientId, setPatientId] = useState("");
  const [testId, setTestId] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [pRes, tRes] = await Promise.all([
          apiFetch<{ patients: PatientOption[] }>("/patients?limit=50"),
          apiFetch<{ tests: TestOption[] }>("/diagnostics/tests"),
        ]);
        if (!active) return;
        if (pRes.data.patients.length > 0) {
          setPatients(pRes.data.patients);
          setPatientId(pRes.data.patients[0].id);
        }
        if (tRes.data.tests.length > 0) {
          setTests(tRes.data.tests);
          setTestId(tRes.data.tests[0].id);
        }
      } catch {
        // Non-blocking
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!patientId || !testId || submitting) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: { orderCode: string } }>(
        "/diagnostics/orders",
        {
          method: "POST",
          body: JSON.stringify({
            patientId,
            testId,
            notes: notes.trim() || undefined,
          }),
        }
      );
      setNotes("");
      toast({
        title: `Lab order ${res.data.order.orderCode} created`,
        description: "Sent to Lab Technician work queue (PENDING_SAMPLE).",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Failed to create order",
        description: err instanceof ApiClientError ? err.message : "Action failed.",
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
          <CardTitle>Create Diagnostic Order</CardTitle>
          <CardDescription>Send a test order to the Lab queue</CardDescription>
        </div>
        <Badge variant="teal">
          <FlaskConical className="h-3 w-3" />
          Lab
        </Badge>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="dx-patient"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Patient
            </label>
            <select
              id="dx-patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="dx-test"
              className="block text-xs font-semibold text-[#0B1F45]"
            >
              Diagnostic Test
            </label>
            <select
              id="dx-test"
              value={testId}
              onChange={(e) => setTestId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-xs"
            >
              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} — {t.name} (৳{t.price})
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Optional prep/clinical note"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-[#D0D5DD] px-3 py-2 text-xs"
          />

          <Button
            type="submit"
            disabled={submitting || patients.length === 0 || tests.length === 0}
            className="w-full gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
          >
            <Plus className="h-4 w-4" />
            {submitting ? "Creating..." : "Create Lab Order"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
