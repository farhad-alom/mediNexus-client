"use client";

import { useEffect, useState } from "react";
import { Activity, Clock, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch } from "@/lib/api";

export interface PatientQueueEntry {
  appointmentId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  branchName: string;
  appointmentDate: string;
  slotTime: string;
  mySerial: number;
  myStatus: "BOOKED" | "WAITING" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  nowServingSerial: number | null;
  aheadCount: number;
  estimatedWaitMinutes: number;
}

interface PatientLiveQueueResponse {
  role: "PATIENT";
  date: string;
  polledAt: string;
  entries: PatientQueueEntry[];
}

export function PatientLiveQueueCard() {
  const [data, setData] = useState<PatientLiveQueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineWarning, setOfflineWarning] = useState(false);

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const res = await apiFetch<PatientLiveQueueResponse>("/queue/live");
        if (!active) return;
        setData(res.data);
        setOfflineWarning(false);
      } catch {
        // Keep last data on network loss and display offline warning
        if (active) setOfflineWarning(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Live Queue Status</CardTitle>
          <CardDescription>Auto-refreshes every 5 seconds</CardDescription>
        </div>
        <Badge variant={offlineWarning ? "warning" : "teal"}>
          {offlineWarning ? "Offline" : "Live • 5s"}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {offlineWarning && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[#B54708]/40 bg-[#FFFAEB] p-3 text-xs text-[#7A2E0E]"
          >
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Connection interrupted. Showing last known queue state and retrying every 5
              seconds.
            </span>
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : !data || data.entries.length === 0 ? (
          <EmptyState
            title="No active queue today"
            description="Once you have an appointment today and reception checks you in, your live serial will appear here."
          />
        ) : (
          <div className="space-y-4">
            {data.entries.map((entry) => (
              <div
                key={entry.appointmentId}
                className="space-y-3 rounded-xl border border-[#155EEF]/30 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-[#667085]">
                      {entry.branchName} • {entry.slotTime}
                    </p>
                    <p className="font-heading text-sm font-bold text-[#0B1F45]">
                      {entry.doctorName} • {entry.specialty}
                    </p>
                  </div>
                  <Badge
                    variant={
                      entry.myStatus === "IN_PROGRESS"
                        ? "success"
                        : entry.myStatus === "WAITING"
                          ? "primary"
                          : "outline"
                    }
                  >
                    {entry.myStatus}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-[#155EEF]/30 bg-[#EAF2FF]/60 p-3 text-center">
                    <p className="text-[10px] font-semibold tracking-wider text-[#002979] uppercase">
                      Your Serial
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#155EEF]">
                      #{entry.mySerial}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] p-3 text-center">
                    <p className="text-[10px] font-semibold tracking-wider text-[#667085] uppercase">
                      Now Serving
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#0B1F45]">
                      {entry.nowServingSerial ? `#${entry.nowServingSerial}` : "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#E6FAF7] px-3 py-2 text-xs text-[#003732]">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Activity className="h-3.5 w-3.5" />
                    Ahead: {entry.aheadCount}
                  </span>
                  <span className="flex items-center gap-1 font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    Est. ~{entry.estimatedWaitMinutes} mins
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
