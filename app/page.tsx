import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  Clock,
  Hospital,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

const SERVICES = [
  {
    icon: CalendarCheck,
    title: "Conflict-Free Slot Booking",
    description:
      "Reserve your exact doctor time slot online with atomic serial assignment and zero double-booking.",
  },
  {
    icon: Activity,
    title: "Live Waiting Queue",
    description:
      "Track your serial number, people ahead, and estimated wait time with automatic 5-second updates.",
  },
  {
    icon: Stethoscope,
    title: "Specialist Consultations",
    description:
      "Book Cardiology, General Medicine, and outpatient consultations at Dhaka Main Branch.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Schedule Notices",
    description:
      "Immediate in-app cancellation notices with clear reasons whenever a doctor is unavailable.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Register or Sign In",
    detail: "Create a Patient account in seconds or sign in with your existing account.",
  },
  {
    step: "02",
    title: "Choose Doctor & Time Slot",
    detail: "Inspect open future slots in Asia/Dhaka time and confirm your serial.",
  },
  {
    step: "03",
    title: "Check In at Reception",
    detail: "Reception checks you into the live waiting queue upon arrival.",
  },
  {
    step: "04",
    title: "Track Live Queue",
    detail: "Follow your turn in real time until the doctor calls your serial.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F9FC] text-[#172B4D]">
      {/* Full-Width Public Header (Stitch Phase 02 Public Chrome + Navy/White Theme) */}
      <header className="sticky top-0 z-30 w-full border-b border-[#E4E7EC] bg-white">
        <div className="flex w-full items-center justify-between px-4 py-3.5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1F45] text-white">
              <Hospital className="h-5 w-5" />
            </span>
            <div>
              <span className="font-heading text-lg font-bold text-[#0B1F45]">
                MediNexus
              </span>
              <span className="ml-2 hidden rounded-full bg-[#EAF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#002979] sm:inline-block">
                Dhaka Main Branch
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#172B4D] md:flex"
          >
            <a href="#services" className="transition-colors hover:text-[#155EEF]">
              Services
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#155EEF]">
              How It Works
            </a>
            <a href="#roles" className="transition-colors hover:text-[#155EEF]">
              Portals
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg border border-[#D0D5DD] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F45] transition-colors hover:bg-[#F1F5F9] sm:text-sm"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F45] sm:text-sm"
            >
              <span>Book Appointment</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Width Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#0B1F45] text-white">
        <div className="grid w-full grid-cols-1 items-center gap-8 px-4 py-14 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-20">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#E6FAF7]">
              <Clock className="h-3.5 w-3.5 text-[#0F9D91]" />
              Asia/Dhaka Live Scheduling &amp; Queue Platform
            </span>
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-white sm:text-5xl">
              Reliable Healthcare Appointments &amp; Live Queue Clarity.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#EEF0FF] sm:text-lg">
              MediNexus connects patients, receptionists, and doctors in one unified
              clinical workflow—eliminating double bookings and waiting-room guesswork.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1149C0]"
              >
                <span>Create Patient Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span>Staff &amp; Patient Sign In</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/auth-hero.png"
                alt="MediNexus reception and clinical consultation environment"
                className="h-72 w-full rounded-xl object-cover sm:h-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Trust & Operational Highlights Strip */}
      <section className="w-full border-b border-[#E4E7EC] bg-white px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#155EEF]">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-bold text-[#0B1F45]">
                Zero Double-Booking
              </p>
              <p className="text-xs text-[#667085]">
                Database-enforced unique slot protection
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#006A62]">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-bold text-[#0B1F45]">
                5-Second Live Queue
              </p>
              <p className="text-xs text-[#667085]">
                Privacy-safe serial &amp; wait estimates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#067647]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-bold text-[#0B1F45]">
                Full Audit Trail
              </p>
              <p className="text-xs text-[#667085]">
                Immutable tracking for clinical actions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Services Section */}
      <section id="services" className="w-full px-4 py-14 sm:px-8 lg:px-12">
        <div className="mb-8">
          <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
            Core Healthcare Workflows
          </h2>
          <p className="mt-1.5 text-sm text-[#667085] sm:text-base">
            Built around real outpatient clinic and waiting-room operations.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className="flex flex-col gap-3 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#155EEF]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-heading text-base font-bold text-[#0B1F45]">
                  {service.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#667085]">
                  {service.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="w-full border-y border-[#E4E7EC] bg-white px-4 py-14 sm:px-8 lg:px-12"
      >
        <div className="mb-8">
          <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
            How Your Visit Flows
          </h2>
          <p className="mt-1.5 text-sm text-[#667085] sm:text-base">
            From online slot reservation to completed consultation.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-5"
            >
              <span className="font-mono text-xs font-semibold text-[#155EEF]">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-heading text-base font-bold text-[#0B1F45]">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-[#667085]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Role-Based Portals */}
      <section id="roles" className="w-full px-4 py-14 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
              Role-Based Workspaces
            </h2>
            <p className="mt-1.5 text-sm text-[#667085] sm:text-base">
              Dedicated consoles for Patients, Receptionists, and Doctors.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#155EEF] hover:underline"
          >
            <Users className="h-4 w-4" />
            <span>Try Demo Accounts on Sign In</span>
          </Link>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6">
            <span className="rounded-full bg-[#EAF2FF] px-2.5 py-1 text-xs font-semibold text-[#002979]">
              Patient Portal
            </span>
            <h3 className="mt-3 font-heading text-lg font-bold text-[#0B1F45]">
              Book &amp; Track Queue
            </h3>
            <p className="mt-1.5 text-sm text-[#667085]">
              Browse doctors, reserve slots, cancel booked visits, and monitor your live
              serial without seeing other patients&apos; data.
            </p>
          </div>

          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6">
            <span className="rounded-full bg-[#E6FAF7] px-2.5 py-1 text-xs font-semibold text-[#003732]">
              Receptionist Desk
            </span>
            <h3 className="mt-3 font-heading text-lg font-bold text-[#0B1F45]">
              Check-In &amp; Availability
            </h3>
            <p className="mt-1.5 text-sm text-[#667085]">
              Manage today&apos;s appointments, book walk-ins, check patients into the
              waiting queue, and mark doctors unavailable when needed.
            </p>
          </div>

          <div className="rounded-xl border border-[#E4E7EC] bg-white p-6">
            <span className="rounded-full bg-[#ECFDF3] px-2.5 py-1 text-xs font-semibold text-[#054F31]">
              Doctor Console
            </span>
            <h3 className="mt-3 font-heading text-lg font-bold text-[#0B1F45]">
              Call Next &amp; Complete
            </h3>
            <p className="mt-1.5 text-sm text-[#667085]">
              View your own waiting patients ordered by serial, call the next patient,
              and complete active consultations one at a time.
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width Navy Footer (matches Stitch Phase 02 Public Chrome) */}
      <footer className="mt-auto w-full bg-[#0B1F45] px-4 py-10 text-white sm:px-8 lg:px-12">
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <p className="font-heading text-base font-bold">MediNexus Health</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Outpatient scheduling, live queue coordination, and clinical auditability.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
              Branch
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              <li>Dhaka Main Branch</li>
              <li>Timezone: Asia/Dhaka</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
              Patient Access
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              <li>
                <Link href="/register" className="hover:text-white">
                  Create Patient Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
              Standards
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              <li>Server-side RBAC</li>
              <li>Fictional Demo Data Only</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
