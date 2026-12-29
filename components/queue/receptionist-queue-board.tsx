"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch } from "@/lib/api";

interface QueueBoardItem {
  doctorId: string;
  doctorName: string;
  specialty: string;
  slotMinutes: number;
  inProgress: {
    id: string;
    serialNumber: number;
    patient: { name: string };
  } | null;
  waiting: Array<{
    id: string;
    serialNumber: number;
    patient: { name: string };
  }>;
  completedCount: number;
}

interface ReceptionistLiveQueueResponse {
  role: "RECEPTIONIST";
  date: string;
  polledAt: string;
  boards: QueueBoardItem[];
}

export function ReceptionistQueueBoard() {
  const [data, setData] = useState<ReceptionistLiveQueueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [offlineWarning, setOfflineWarning] = useState(false);

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const res = await apiFetch<ReceptionistLiveQueueResponse>("/queue/live");
        if (!active) return;
        setData(res.data);
        setOfflineWarning(false);
      } catch {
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
          <CardTitle>Today&apos;s Live Queue Board</CardTitle>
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
            <span>Connection lost. Showing last known queue board.</span>
          </div>
        )}

        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : !data || data.boards.length === 0 ? (
          <EmptyState
            title="No active doctor queues"
            description="Doctor queue cards appear here once doctors are active."
          />
        ) : (
          <div className="space-y-3">
            {data.boards.map((board) => (
              <div
                key={board.doctorId}
                className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white"
              >
                <div className="flex items-center justify-between bg-[#0B1F45] px-4 py-2.5 text-white">
                  <div>
                    <p className="text-[11px] text-blue-200">{board.specialty}</p>
                    <p className="font-heading text-sm font-bold">{board.doctorName}</p>
                  </div>
                  <Badge variant="teal">Done: {board.completedCount}</Badge>
                </div>

                <div className="space-y-2.5 p-3.5">
                  <div className="rounded-lg bg-[#F7F9FC] p-2.5">
                    <p className="text-[10px] font-semibold text-[#155EEF] uppercase">
                      In Consultation
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-[#0B1F45]">
                      {board.inProgress
                        ? `#${board.inProgress.serialNumber} • ${board.inProgress.patient.name}`
                        : "None"}
                    </p>
                  </div>

                  {board.waiting.length === 0 ? (
                    <p className="text-xs text-[#667085]">No patients waiting</p>
                  ) : (
                    <div className="space-y-1">
                      {board.waiting.slice(0, 4).map((w, idx) => (
                        <div
                          key={w.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="font-medium text-[#0B1F45]">
                            <span className="font-mono font-bold text-[#155EEF]">
                              #{w.serialNumber}
                            </span>{" "}
                            {w.patient.name}
                          </span>
                          {idx === 0 && <Badge variant="primary">Next</Badge>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
