import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-14 w-full animate-pulse rounded-lg border border-[#E4E7EC] bg-[#F1F5F9]"
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D0D5DD] bg-[#F7F9FC] px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#667085] shadow-xs">
        <Inbox className="h-5 w-5" />
      </span>
      <h3 className="mt-3 font-heading text-sm font-semibold text-[#0B1F45]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[#667085]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-[#B42318]/40 bg-[#FEF3F2] px-6 py-8 text-center"
    >
      <AlertTriangle className="h-6 w-6 text-[#B42318]" />
      <p className="mt-2 text-sm font-semibold text-[#7A271A]">{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="mt-4 border-[#B42318]/40 bg-white text-[#7A271A] hover:bg-[#FEF3F2]"
        >
          Retry
        </Button>
      )}
    </div>
  );
}

export function PlaceholderMetricCard({
  label,
  helper,
  phaseBadge,
  icon,
}: {
  label: string;
  helper: string;
  phaseBadge: string;
  icon: ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#667085]">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#155EEF]">
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-heading text-2xl font-bold text-[#0B1F45]">—</span>
        <Badge variant="outline" className="text-[11px] font-medium text-[#667085]">
          {phaseBadge}
        </Badge>
      </div>
      <p className="mt-2 text-xs text-[#667085]">{helper}</p>
    </Card>
  );
}
