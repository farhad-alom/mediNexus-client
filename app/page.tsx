import Link from "next/link";
import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  Compass,
  FileCheck2,
  FlaskConical,
  Hospital,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

const SERVICES = [
  {
    icon: Stethoscope,
    title: "Specialist OPD",
    description:
      "Cardiology and General Medicine consultations with conflict-free time slot booking.",
  },
  {
    icon: FlaskConical,
    title: "Diagnostic Lab",
    description:
      "Sample collection tracking from PENDING_SAMPLE to doctor-verified READY reports.",
  },
  {
    icon: Activity,
    title: "Live Queue & Serial",
    description:
      "5-second polling queue updates with serial number, people ahead, and wait estimate.",
  },
  {
    icon: ShieldCheck,
    title: "Audit & Privacy",
    description:
      "Immutable audit trail for bookings, cancellations, check-ins, and report approvals.",
  },
];

const FEATURED_DOCTORS = [
  {
    initials: "FK",
    avatarBg: "bg-[#0B1F45]",
    name: "Dr. Farhana Kabir",
    specialty: "Cardiology",
    schedule: "Dhaka Main Branch • 09:00 – 13:00 (15m slots)",
  },
  {
    initials: "MI",
    avatarBg: "bg-[#006A62]",
    name: "Dr. Mahmudul Islam",
    specialty: "General Medicine",
    schedule: "Dhaka Main Branch • 10:00 – 16:00 (15m slots)",
  },
];

const STEPS = [
  {
    step: "STEP 01",
    title: "Register & Pick Slot",
    detail:
      "Create a Patient account and book an open Asia/Dhaka slot with zero double-booking.",
  },
  {
    step: "STEP 02",
    title: "Check-In & Live Serial",
    detail:
      "Reception checks you in (BOOKED → WAITING) and your live queue updates every 5s.",
  },
  {
    step: "STEP 03",
    title: "Consultation & Lab Orders",
    detail:
      "Doctor calls lowest waiting serial atomically and orders any needed diagnostic tests.",
  },
  {
    step: "STEP 04",
    title: "Verified Report Delivery",
    detail:
      "Lab submits results for doctor sign-off; patients view and print only READY reports.",
  },
];

const FAQS = [
  {
    q: "How does MediNexus prevent double booking?",
    a: "PostgreSQL partial unique indexes and Prisma transactions guarantee only one active appointment per doctor, date, and time slot—even under simultaneous requests.",
  },
  {
    q: "When can I view or print my diagnostic report?",
    a: "Draft and unapproved lab results remain locked. Your report unlocks in the Patient Portal the moment an authorized doctor approves it to READY.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F9FC] text-[#172B4D]">
      {/* Demo Build Announcement Bar (Stitch Phase 19) */}
      <div className="flex w-full flex-wrap items-center justify-between gap-2 bg-[#0B1F45] px-4 py-2 text-xs text-white sm:px-8 lg:px-12">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#0F9D91] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase">
            DEMO BUILD
          </span>
          <span className="text-slate-200">
            Fictional healthcare data shown for MediNexus platform demonstration.
          </span>
        </div>
        <Link
          href="/demo"
          className="font-semibold text-blue-200 underline-offset-2 hover:text-white hover:underline"
        >
          View Demo Role Guide →
        </Link>
      </div>

      {/* Full-Width Public Navbar */}
      <header className="sticky top-0 z-30 w-full border-b border-[#E4E7EC] bg-white">
        <div className="flex w-full items-center justify-between px-4 py-3.5 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1F45] text-white">
              <Hospital className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-lg leading-tight font-bold text-[#0B1F45]">
                MediNexus
              </p>
              <p className="text-[11px] text-[#667085]">
                Dhaka Main Branch • Asia/Dhaka
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#172B4D] lg:flex"
          >
            <a href="#services" className="transition-colors hover:text-[#155EEF]">
              Services
            </a>
            <a href="#doctors" className="transition-colors hover:text-[#155EEF]">
              Doctors
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#155EEF]">
              How It Works
            </a>
            <a href="#faq" className="transition-colors hover:text-[#155EEF]">
              FAQ
            </a>
            <a href="#contact" className="transition-colors hover:text-[#155EEF]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/demo"
              className="hidden rounded-lg bg-[#E6FAF7] px-3 py-2 text-xs font-semibold text-[#003732] transition-colors hover:bg-[#0F9D91] hover:text-white sm:inline-flex"
            >
              Demo Roles
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F45] transition-colors hover:bg-[#F1F5F9] sm:text-sm"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F45] sm:text-sm"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Width Hero Section */}
      <section className="w-full bg-white">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-16">
          <div className="flex flex-col gap-5 lg:col-span-6">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#EAF2FF] px-3 py-1 text-xs font-semibold text-[#002979]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#155EEF]" />
              Conflict-Free Scheduling • Live Queue • Verified Diagnostics
            </span>
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-[#0B1F45] sm:text-5xl">
              Coordinated Clinical Care &amp; Verified Diagnostics, Built for Clarity.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#667085] sm:text-lg">
              Book specialist consultations without double-booking, track your live
              waiting-room serial every 5 seconds, and access doctor-verified lab
              reports securely.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#155EEF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B1F45]"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Book an Appointment</span>
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-5 py-3 text-sm font-semibold text-[#0B1F45] transition-colors hover:bg-[#F1F5F9]"
              >
                <Compass className="h-4 w-4 text-[#155EEF]" />
                <span>Explore Demo Roles</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-[#F7F9FC] p-2 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/auth-hero.png"
                alt="MediNexus outpatient clinic reception and clinical care"
                className="h-72 w-full rounded-xl object-cover sm:h-96"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Navy Trust & Capabilities Bar */}
      <section className="w-full bg-[#0B1F45] px-4 py-8 text-white sm:px-8 lg:px-12">
        <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-heading text-2xl font-bold">Zero Double-Booking</p>
            <p className="mt-1 text-xs text-slate-300">
              PostgreSQL unique index + transaction locks
            </p>
          </div>
          <div>
            <p className="font-heading text-2xl font-bold">5-Second Polling</p>
            <p className="mt-1 text-xs text-slate-300">
              Serverless-ready live waiting room updates
            </p>
          </div>
          <div>
            <p className="font-heading text-2xl font-bold">4 Role Portals</p>
            <p className="mt-1 text-xs text-slate-300">
              Patient, Receptionist, Doctor &amp; Lab Staff
            </p>
          </div>
          <div>
            <p className="font-heading text-2xl font-bold">100% Audited</p>
            <p className="mt-1 text-xs text-slate-300">
              Immutable logs for clinical &amp; queue actions
            </p>
          </div>
        </div>
      </section>

      {/* Integrated Healthcare Services */}
      <section id="services" className="w-full px-4 py-14 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#155EEF] uppercase">
              CLINICAL CAPABILITIES
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
              Integrated Healthcare Services
            </h2>
          </div>
          <Link
            href="/login"
            className="text-sm font-semibold text-[#155EEF] hover:underline"
          >
            Sign in to book or view catalog →
          </Link>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className="flex flex-col gap-3 rounded-xl border border-[#E4E7EC] bg-white p-6 shadow-xs"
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

      {/* Featured Specialists */}
      <section
        id="doctors"
        className="w-full border-y border-[#E4E7EC] bg-white px-4 py-14 sm:px-8 lg:px-12"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold tracking-wider text-[#155EEF] uppercase">
              MEDICAL LEADERSHIP
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
              Featured Specialists
            </h2>
          </div>
          <Link
            href="/register"
            className="text-sm font-semibold text-[#155EEF] hover:underline"
          >
            Book available slots →
          </Link>
        </div>

        <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2">
          {FEATURED_DOCTORS.map((doc) => (
            <div
              key={doc.name}
              className="flex flex-col justify-between gap-4 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-6 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold text-white ${doc.avatarBg}`}
                >
                  {doc.initials}
                </span>
                <div>
                  <h3 className="font-heading text-base font-bold text-[#0B1F45]">
                    {doc.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#155EEF]">{doc.specialty}</p>
                  <p className="mt-1 text-xs text-[#667085]">{doc.schedule}</p>
                </div>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg bg-[#EAF2FF] px-4 py-2 text-xs font-semibold text-[#002979] transition-colors hover:bg-[#155EEF] hover:text-white"
              >
                Book Consultation
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* How MediNexus Works + RBAC Trust Panel */}
      <section id="how-it-works" className="w-full px-4 py-14 sm:px-8 lg:px-12">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold tracking-wider text-[#155EEF] uppercase">
              SEAMLESS PATIENT JOURNEY
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
              How MediNexus Works
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-[#E4E7EC] bg-white p-5"
                >
                  <span className="font-mono text-xs font-semibold text-[#155EEF]">
                    {s.step}
                  </span>
                  <h3 className="mt-1.5 font-heading text-base font-bold text-[#0B1F45]">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#667085]">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-[#0B1F45] p-8 text-white lg:col-span-5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#E6FAF7]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0F9D91]" />
              Patient Privacy &amp; Clinical Safety
            </span>
            <h3 className="mt-4 font-heading text-2xl font-bold">
              Protected by Strict Role-Based Access Control
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2.5">
                <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9D91]" />
                <span>
                  Unapproved lab drafts remain locked until signed by an authorized
                  doctor.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9D91]" />
                <span>
                  Patients never see other patients&apos; personal details in the live
                  queue.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9D91]" />
                <span>
                  Every booking, cancellation, check-in, and approval is recorded in an
                  immutable audit log.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="w-full border-t border-[#E4E7EC] bg-white px-4 py-14 sm:px-8 lg:px-12"
      >
        <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 grid w-full grid-cols-1 gap-5 md:grid-cols-2">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-6"
            >
              <h3 className="font-heading text-base font-bold text-[#0B1F45]">
                {item.q}
              </h3>
              <p className="mt-2 text-sm text-[#667085]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Navy Footer */}
      <footer
        id="contact"
        className="mt-auto w-full bg-[#0B1F45] px-4 py-10 text-white sm:px-8 lg:px-12"
      >
        <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="font-heading text-base font-bold">MediNexus Healthcare</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Dhaka Main Branch • Conflict-safe outpatient scheduling, 5-second live
              queue polling, and verified diagnostic reports.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
              Contact (Demo)
            </p>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              <li>care@medinexus-demo.example</li>
              <li>Timezone: Asia/Dhaka</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
              Quick Access
            </p>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
              <Link href="/login" className="hover:text-white">
                Sign In
              </Link>
              <Link href="/register" className="hover:text-white">
                Register
              </Link>
              <Link href="/demo" className="hover:text-white">
                Demo Role Guide
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-400">
          <span>© 2026 MediNexus Demo Platform.</span>
          <span>Fictional demo data only. No real patient records.</span>
        </div>
      </footer>
    </div>
  );
}
