"use client";

import { useEffect } from "react";
import { Hospital, Printer, ShieldCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface PrintableReportData {
  orderCode: string;
  testName: string;
  testCode: string;
  sampleType?: string;
  patientName: string;
  resultText: string | null;
  approvedByName?: string | null;
  approvedAt?: string | null;
  collectedByName?: string | null;
}

interface PrintableReportModalProps {
  report: PrintableReportData | null;
  onClose: () => void;
}

export function PrintableReportModal({ report, onClose }: PrintableReportModalProps) {
  useEffect(() => {
    if (!report) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F7F9FC] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Diagnostic Report"
    >
      {/* Top Action Bar (hidden when printing) */}
      <div className="flex w-full items-center justify-between bg-[#0B1F45] px-6 py-3 text-white print:hidden">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#0F9D91]" />
          <div>
            <p className="text-sm font-bold">Verified Printable Diagnostic Report</p>
            <p className="font-mono text-xs text-slate-300">
              {report.orderCode} • Print-Ready Layout
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={() => window.print()}
            className="gap-1.5 bg-[#155EEF] text-white hover:bg-[#1149C0]"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
          <button
            type="button"
            aria-label="Close print preview"
            onClick={onClose}
            className="rounded-lg border border-white/20 p-2 text-white hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <div className="mx-auto my-8 w-full max-w-3xl rounded-2xl border border-[#E4E7EC] bg-white p-8 shadow-sm print:my-0 print:border-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0B1F45] pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1F45] text-white">
              <Hospital className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-heading text-xl font-bold text-[#0B1F45]">
                MediNexus Diagnostics
              </h2>
              <p className="text-xs text-[#667085]">
                Dhaka Main Branch • Accredited Clinical Laboratory
              </p>
            </div>
          </div>
          <div className="text-right">
            <Badge variant="success">FINAL VERIFIED REPORT</Badge>
            <p className="mt-1 font-mono text-xs font-semibold text-[#0B1F45]">
              {report.orderCode}
            </p>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-[#667085]">Patient Name</p>
            <p className="text-sm font-bold text-[#0B1F45]">{report.patientName}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#667085]">Investigation</p>
            <p className="text-sm font-semibold text-[#0B1F45]">{report.testName}</p>
            <p className="font-mono text-[11px] text-[#155EEF]">{report.testCode}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#667085]">Specimen</p>
            <p className="text-xs font-medium text-[#0B1F45]">
              {report.sampleType ?? "Clinical Sample"}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#667085]">Approved At</p>
            <p className="text-xs font-medium text-[#0B1F45]">
              {report.approvedAt
                ? new Date(report.approvedAt).toLocaleString("en-GB", {
                    timeZone: "Asia/Dhaka",
                  })
                : "Verified"}
            </p>
          </div>
        </div>

        {/* Result Box */}
        <div className="mt-6 rounded-xl border border-[#E4E7EC] p-5">
          <p className="text-xs font-semibold tracking-wider text-[#667085] uppercase">
            Diagnostic Findings &amp; Result Summary
          </p>
          <p className="mt-3 whitespace-pre-wrap font-mono text-sm leading-relaxed text-[#0B1F45]">
            {report.resultText ?? "No result text recorded."}
          </p>
        </div>

        {/* Sign-Off */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E4E7EC] pt-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] text-[#667085]">Prepared &amp; Run By</p>
            <p className="text-sm font-semibold text-[#0B1F45]">
              {report.collectedByName ?? "MediNexus Lab Technologist"}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#667085]">Digitally Verified &amp; Approved By</p>
            <p className="text-sm font-semibold text-[#0B1F45]">
              {report.approvedByName ?? "Authorized Clinician"}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-[#F1F5F9] p-3 text-[11px] text-[#667085]">
          <strong>Clinical Disclaimer:</strong> Diagnostic results must be correlated
          clinically with patient symptoms and history by a licensed physician.
        </div>
      </div>
    </div>
  );
}
