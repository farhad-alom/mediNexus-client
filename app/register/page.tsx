"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Hospital,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { ApiClientError } from "@/lib/api";
import { ROLE_HOME_ROUTE } from "@/lib/permissions";

export default function RegisterPage() {
  const { user, isLoading, register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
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

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (!agreed) {
      setError("Please accept the Patient Portal Terms to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      router.replace(ROLE_HOME_ROUTE[created.role]);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Unable to register. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const hasMinLength = password.length >= 8;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F9FC] text-[#172B4D]">
      {/* Top Bar (matches Stitch Phase 04 Patient Registration) */}
      <header className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white px-6 py-3 sm:px-8">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F45] text-white">
              <Hospital className="h-4 w-4" />
            </span>
            <span className="font-heading text-base font-bold text-[#0B1F45]">
              MediNexus
            </span>
          </Link>
          <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-semibold text-[#054F31]">
            Patient Self-Registration
          </span>
        </div>

        <Link
          href="/login"
          className="text-xs font-semibold text-[#155EEF] hover:underline"
        >
          Already registered? Sign In
        </Link>
      </header>

      <main className="grid w-full flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Panel */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-[#0B1F45] p-8 text-white lg:col-span-5 lg:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/auth-hero.png"
            alt="MediNexus patient care center"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />

          <div className="relative z-10 flex flex-col gap-4">
            <span className="inline-flex w-fit items-center rounded-full bg-[#006A62] px-3 py-1 text-xs font-semibold text-white">
              Patient Portal Account
            </span>
            <h1 className="font-heading text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
              Your Health Schedule &amp; Live Queue Access
            </h1>
            <p className="max-w-md text-base leading-relaxed text-[#EEF0FF]">
              Book appointments online with conflict-free time slots, track your live
              queue serial, and receive instant schedule updates.
            </p>
          </div>

          <div className="relative z-10 mt-8 rounded-xl border border-[#E4E7EC]/25 bg-[#0B1F45]/90 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold text-white">
              Looking for a Staff or Doctor Account?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#EEF0FF]">
              Public registration creates a <strong>Patient</strong> account only.
              Receptionist and Doctor accounts are provisioned securely by system setup.
            </p>
          </div>
        </section>

        {/* Right Registration Form */}
        <section className="flex items-center justify-center bg-white p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="flex w-full max-w-lg flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0B1F45] sm:text-[28px]">
                Create your Patient account
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Register in seconds to book doctors and track your live serial.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-[#B42318] bg-[#FEF3F2] p-4"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]" />
                <p className="text-xs font-semibold text-[#7A271A]">{error}</p>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="reg-name"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Full legal name
                </label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Amina Rahman"
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-4 py-2.5 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-email"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Email address
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="amina@example.com"
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-4 py-2.5 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="reg-phone"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Mobile number <span className="text-[#667085]">(optional)</span>
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801700000000"
                  className="w-full rounded-lg border border-[#D0D5DD] bg-white px-4 py-2.5 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="reg-pw"
                  className="text-xs font-semibold text-[#0B1F45]"
                >
                  Create password
                </label>
                <div className="relative">
                  <input
                    id="reg-pw"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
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
                <div
                  className={`flex items-center gap-1.5 pt-1 text-xs font-medium ${
                    hasMinLength ? "text-[#067647]" : "text-[#667085]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>8+ characters required</span>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 rounded border-[#D0D5DD] text-[#155EEF] focus:ring-[#155EEF]"
                  />
                  <span className="text-xs text-[#667085]">
                    I agree to the MediNexus Patient Portal Terms and Medical Data
                    Privacy Notice.
                  </span>
                </label>
              </div>

              <div className="pt-1 sm:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B1F45] disabled:cursor-wait disabled:bg-[#0B1F45]"
                >
                  <span>
                    {submitting ? "Creating account..." : "Create Patient Account"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
