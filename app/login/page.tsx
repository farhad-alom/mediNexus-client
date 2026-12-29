"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Hospital,
  Info,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ApiClientError } from "@/lib/api";
import { DEMO_ACCOUNTS, ROLE_HOME_ROUTE } from "@/lib/permissions";

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(ROLE_HOME_ROUTE[user.role]);
    }
  }, [user, isLoading, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const signedInUser = await login({ email: email.trim(), password });
      router.replace(ROLE_HOME_ROUTE[signedInUser.role]);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAccount(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F9FC] text-[#172B4D]">
      {/* Top Utility Bar (matches Stitch Phase 04 Sign In) */}
      <header className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-6 py-2.5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F45] text-white">
              <Hospital className="h-4 w-4" />
            </span>
            <span className="font-heading text-base font-bold text-[#0B1F45]">
              MediNexus Portal
            </span>
          </Link>
          <span className="rounded-full bg-[#EAF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#002979]">
            Secure Sign In
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4E7EC] bg-[#F1F5F9] p-1">
          <span className="px-2 text-[11px] font-semibold text-[#667085]">
            Demo Quick-Fill:
          </span>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => fillDemoAccount(acc.email, acc.password)}
              className="rounded px-2.5 py-1 text-xs font-semibold text-[#0B1F45] transition hover:bg-white hover:shadow-xs"
            >
              {acc.role === "PATIENT"
                ? "Patient"
                : acc.role === "RECEPTIONIST"
                  ? "Receptionist"
                  : acc.role === "DOCTOR"
                    ? "Doctor"
                    : "Lab"}
            </button>
          ))}
        </div>
      </header>

      {/* Split-Screen Auth Container */}
      <main className="grid w-full flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Healthcare Panel */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#0B1F45] p-8 text-white lg:col-span-5 lg:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/auth-hero.png"
            alt="Calm modern MediNexus diagnostic center interior"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />

          <div className="relative z-10 flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#155EEF] px-3 py-1 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role-Based Access Control
            </span>
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
              Unified Clinical &amp; Diagnostic Access
            </h1>
            <p className="max-w-md text-base leading-relaxed text-[#EEF0FF]">
              Sign in once to access your authorized MediNexus workspace—whether
              booking appointments, managing live queues, or coordinating patient care.
            </p>
          </div>

          <div className="relative z-10 mt-8 flex flex-col gap-1.5 rounded-xl border border-[#E4E7EC]/25 bg-[#0B1F45]/90 p-4 backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#0F9D91]" />
              <span className="text-sm font-semibold text-white">
                How Workspace Routing Works
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#EEF0FF]">
              Permissions are strictly determined by your account&apos;s assigned role.
              Users cannot self-select elevated clinical or reception roles.
            </p>
          </div>
        </section>

        {/* Right Sign-In Form Area */}
        <section className="flex items-center justify-center bg-white p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="flex w-full max-w-md flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-[28px]">
                Sign in to MediNexus
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Enter your registered email address and password.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-[#B42318] bg-[#FEF3F2] p-4"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]" />
                <div>
                  <p className="text-xs font-semibold text-[#7A271A]">{error}</p>
                  <p className="mt-0.5 text-xs text-[#7A271A]">
                    Please check your credentials and try again.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="signin-email"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Email address
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="patient.demo@medinexus.local"
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-4 py-2.5 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="signin-password"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2.5 pr-11 pl-4 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#667085] hover:text-[#0B1F45]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B1F45] disabled:cursor-wait disabled:bg-[#0B1F45]"
              >
                {submitting ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                      aria-hidden="true"
                    />
                    <span>Verifying credentials &amp; role...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-start gap-3 rounded-lg border border-[#E4E7EC] bg-[#F7F9FC] p-4">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
              <p className="text-xs leading-relaxed text-[#667085]">
                Your destination workspace (Patient Portal, Reception Desk, or Doctor
                Console) is assigned automatically by your account permissions.
              </p>
            </div>

            <p className="text-center text-xs text-[#667085]">
              New patient?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#155EEF] hover:underline"
              >
                Create a Patient Account
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
