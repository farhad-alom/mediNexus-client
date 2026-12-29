import Link from "next/link";
import {
  ArrowLeft,
  FlaskConical,
  Headset,
  Hospital,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from "lucide-react";

const DEMO_ROLES = [
  {
    badge: "SELF-SERVICE",
    badgeStyle: "bg-[#ECFDF3] text-[#054F31]",
    icon: UserCheck,
    title: "Patient Portal",
    persona: "Amina Rahman • patient.demo@medinexus.local",
    description:
      "Browse doctors and Asia/Dhaka slots, book conflict-free appointments, cancel BOOKED visits, track 5s live queue, and view READY lab reports.",
    flows: "Password: Demo@1234 • Flows: Book Slot, Cancel, Live Serial",
    href: "/login",
    cta: "Sign In as Patient",
  },
  {
    badge: "FRONT DESK",
    badgeStyle: "bg-[#EAF2FF] text-[#002979]",
    icon: Headset,
    title: "Receptionist",
    persona: "Tariq Hasan • receptionist.demo@medinexus.local",
    description:
      "Search registered patients, book walk-in slots, check patients into the waiting queue, create lab orders, and mark doctors unavailable.",
    flows: "Password: Demo@1234 • Flows: Check-In, Unavailability",
    href: "/login",
    cta: "Sign In as Receptionist",
  },
  {
    badge: "CLINICAL",
    badgeStyle: "bg-[#E6FAF7] text-[#003732]",
    icon: Stethoscope,
    title: "Doctor / Reviewer",
    persona: "Dr. Farhana Kabir (Cardiology) • doctor.cardiology@medinexus.local",
    description:
      "View own waiting queue ordered by serial, call next patient atomically, complete active consultations, and approve lab reports to READY.",
    flows: "Password: Demo@1234 • Flows: Call Next, Complete, Approve",
    href: "/login",
    cta: "Sign In as Doctor",
  },
  {
    badge: "DIAGNOSTICS",
    badgeStyle: "bg-[#FFFAEB] text-[#7A2E0E]",
    icon: FlaskConical,
    title: "Lab Technician",
    persona: "Tanvir Ahmed • lab.demo@medinexus.local",
    description:
      "Manage the diagnostic test catalog, collect samples (PENDING_SAMPLE → PROCESSING), and submit results for doctor approval.",
    flows: "Password: Demo@1234 • Flows: Sample Collection, Result Entry",
    href: "/login",
    cta: "Sign In as Lab Staff",
  },
];

export default function DemoAccessGuidePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F9FC] text-[#172B4D]">
      {/* Header (Stitch Phase 19 Demo Guide) */}
      <header className="flex w-full flex-wrap items-center justify-between gap-4 bg-[#0B1F45] px-6 py-4 text-white sm:px-10">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#155EEF]">
            <Hospital className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-heading text-lg font-bold">
              MediNexus Demo Access Guide
            </h1>
            <p className="text-xs text-slate-300">
              Presentation &amp; Role-Selection Entry Point
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Homepage
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-[#155EEF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1149C0]"
          >
            Standard Sign In
          </Link>
        </div>
      </header>

      <main className="w-full flex-1 space-y-6 px-6 py-8 sm:px-10">
        {/* Safe Sandbox Notice (never exposes real credentials publicly) */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0F9D91]/40 bg-[#E6FAF7] p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#006A62]" />
            <div>
              <p className="font-heading text-sm font-bold text-[#003732]">
                Safe Sandbox Role Launcher
              </p>
              <p className="mt-0.5 text-xs text-[#003732]">
                Select any implemented MediNexus role below to sign in and test
                role-scoped workflows with fictional demo data (password for all demo
                accounts: Demo@1234).
              </p>
            </div>
          </div>
          <span className="rounded-md border border-[#0F9D91]/30 bg-white px-3 py-1 font-mono text-xs font-semibold text-[#003732]">
            ENV: DEMO-SANDBOX
          </span>
        </div>

        {/* Role Cards Grid */}
        <section className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
          {DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between gap-5 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase ${item.badgeStyle}`}
                    >
                      {item.badge}
                    </span>
                    <Icon className="h-5 w-5 text-[#155EEF]" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#0B1F45]">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs font-semibold text-[#155EEF]">
                      {item.persona}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#667085]">
                      {item.description}
                    </p>
                  </div>

                  <p className="text-xs font-semibold text-[#0B1F45]">{item.flows}</p>
                </div>

                <Link
                  href={item.href}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-[#155EEF] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F45]"
                >
                  {item.cta}
                </Link>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
