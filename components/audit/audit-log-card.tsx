"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, LoadingSkeleton } from "@/components/ui/state-views";
import { apiFetch } from "@/lib/api";

interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  oldStatus: string | null;
  newStatus: string | null;
  createdAt: string;
  actor: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export function AuditLogViewerCard() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ logs: AuditLogEntry[] }>("/audit-logs?limit=12");
        if (active) setLogs(res.data.logs);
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
          <CardTitle>Recent Audit Trail</CardTitle>
          <CardDescription>Immutable record of clinical &amp; queue actions</CardDescription>
        </div>
        <Badge variant="outline">
          <ShieldCheck className="h-3 w-3 text-[#067647]" />
          Read-Only
        </Badge>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : logs.length === 0 ? (
          <EmptyState
            title="No audit events yet"
            description="Bookings, cancellations, check-ins, and approvals are logged here."
          />
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#155EEF]">
                    {log.action}
                  </span>
                  <span className="text-[11px] text-[#667085]">
                    {new Date(log.createdAt).toLocaleTimeString("en-GB", {
                      timeZone: "Asia/Dhaka",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="mt-1 text-[#0B1F45]">
                  {log.actor ? `${log.actor.name} (${log.actor.role})` : "System"}
                  {log.oldStatus || log.newStatus
                    ? ` • ${log.oldStatus ?? "—"} → ${log.newStatus ?? "—"}`
                    : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
