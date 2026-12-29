"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Play, Users, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface QueuePatientEntry {
  id: string;
  serialNumber: number;
  slotTime: string;
  status: "BOOKED" | "WAITING" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  patient: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
}

interface DoctorLiveQueueResponse {
  role: "DOCTOR";
  date: string;
  polledAt: string;
  inProgress: QueuePatientEntry | null;
  waiting: QueuePatientEntry[];
  completedCount: number;
  bookedCount: number;
}

export function DoctorQueueConsole() {
  const { toast } = useToast();
  const [queue, setQueue] = useState<DoctorLiveQueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineWarning, setOfflineWarning] = useState(false);
  const [acting, setActing] = useState(false);

  const pollQueue = useCallback(async () => {
    try {
      const res = await apiFetch<DoctorLiveQueueResponse>("/queue/live");
      setQueue(res.data);
      setOfflineWarning(false);
    } catch {
      setOfflineWarning(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      if (active) await pollQueue();
    }
    void run();
    const timer = window.setInterval(() => {
      if (active) void pollQueue();
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [pollQueue]);

  async function handleCallNext() {
    if (acting) return;
    setActing(true);
    try {
      const res = await apiFetch<{ appointment: QueuePatientEntry }>(
        "/queue/call-next",
        {
          method: "POST",
          body: JSON.stringify({}),
        }
      );
      await pollQueue();
      toast({
        title: `Called Serial #${res.data.appointment.serialNumber}`,
        description: `${res.data.appointment.patient.name} is now in consultation.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Cannot call next",
        description:
          err instanceof ApiClientError ? err.message : "Failed to call next patient.",
        variant: err instanceof ApiClientError && err.statusCode === 404 ? "info" : "error",
      });
    } finally {
      setActing(false);
    }
  }

  async function handleComplete(appointmentId: string) {
    if (acting) return;
    setActing(true);
    try {
      const res = await apiFetch<{ appointment: QueuePatientEntry }>(
        `/queue/${appointmentId}/complete`,
        { method: "POST" }
      );
      await pollQueue();
      toast({
        title: `Completed Serial #${res.data.appointment.serialNumber}`,
        description: "Consultation marked DONE.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Could not complete",
        description:
          err instanceof ApiClientError ? err.message : "Failed to complete visit.",
        variant: "error",
      });
    } finally {
      setActing(false);
    }
  }

  return (
    <div className="space-y-6">
      {offlineWarning && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#B54708]/40 bg-[#FFFAEB] px-4 py-3 text-xs text-[#7A2E0E]"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Network connection lost. Displaying last known queue state and retrying
            every 5 seconds.
          </span>
        </div>
      )}

      {/* Summary Bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#667085]">Waiting in Queue</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#0B1F45]">
            {queue?.waiting.length ?? 0}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#667085]">Completed Today</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#067647]">
            {queue?.completedCount ?? 0}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#667085]">Booked (Not Checked In)</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#155EEF]">
            {queue?.bookedCount ?? 0}
          </p>
        </Card>
      </div>

      {/* Stitch Phase 10 Split: Active Consultation (5) + Waiting Queue (7) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border-[#155EEF]/40 lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Active Consultation</CardTitle>
              <CardDescription>One patient IN_PROGRESS at a time</CardDescription>
            </div>
            <Badge variant={queue?.inProgress ? "teal" : "outline"}>
              {queue?.inProgress ? `Serial #${queue.inProgress.serialNumber}` : "Idle"}
            </Badge>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingSkeleton rows={2} />
            ) : queue?.inProgress ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#F7F9FC] p-4">
                  <p className="font-mono text-xs font-semibold text-[#155EEF]">
                    Serial #{queue.inProgress.serialNumber} • {queue.inProgress.slotTime}
                  </p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0B1F45]">
                    {queue.inProgress.patient.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#667085]">
                    {queue.inProgress.patient.phone ?? queue.inProgress.patient.email}
                  </p>
                </div>

                <Button
                  type="button"
                  disabled={acting}
                  onClick={() => handleComplete(queue.inProgress!.id)}
                  className="w-full gap-1.5 bg-[#067647] text-white hover:bg-[#054F31]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {acting ? "Completing..." : "Mark Complete"}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <EmptyState
                  title="No active consultation"
                  description="Click Call Next Patient to start the next checked-in visit."
                />
                <Button
                  type="button"
                  disabled={acting}
                  onClick={handleCallNext}
                  className="w-full gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
                >
                  <Play className="h-4 w-4" />
                  {acting ? "Calling..." : "Call Next Patient"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Waiting Queue ({queue?.waiting.length ?? 0})</CardTitle>
              <CardDescription>
                Lowest waiting serial is called next • 5s polling
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={acting}
              onClick={handleCallNext}
              className="gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
            >
              <Play className="h-3.5 w-3.5" />
              Call Next
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <LoadingSkeleton rows={3} />
            ) : !queue || queue.waiting.length === 0 ? (
              <EmptyState
                title="No patients waiting"
                description="Checked-in patients will appear here automatically."
              />
            ) : (
              <div className="space-y-2.5">
                {queue.waiting.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF2FF] font-mono text-xs font-bold text-[#155EEF]">
                        #{item.serialNumber}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#0B1F45]">
                            {item.patient.name}
                          </p>
                          {idx === 0 && <Badge variant="primary">Next in Line</Badge>}
                        </div>
                        <p className="text-xs text-[#667085]">
                          Slot {item.slotTime} •{" "}
                          {item.patient.phone ?? item.patient.email}
                        </p>
                      </div>
                    </div>
                    <Badge variant="warning">
                      <Users className="h-3 w-3" />
                      Waiting
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
