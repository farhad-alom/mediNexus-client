"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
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
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#F7F9FC] lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="flex flex-col justify-between bg-[#0B1F45] px-6 py-10 text-white sm:px-12 lg:px-16 lg:py-14">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-lg font-bold">
              M
            </div>
            <div>
              <p className="text-xl font-bold tracking-tight">MediNexus</p>
              <p className="text-xs text-slate-300">Healthcare Management Platform</p>
            </div>
          </Link>

          <div className="mt-12 max-w-lg space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role-Based Secure Access
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Seamless appointments, live queues, and clinical coordination.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Sign in with your Patient, Receptionist, or Doctor account. Access and
              navigation are enforced by your assigned role on the server.
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-white/15 bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
            Fictional Demo Accounts (Password: Demo@1234)
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemoAccount(acc.email, acc.password)}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-left text-xs transition hover:bg-white/15"
              >
                <p className="font-semibold text-white">{acc.label}</p>
                <p className="mt-0.5 truncate text-[11px] text-slate-300">{acc.email}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex w-full items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-[#0B1F45]">Sign in to MediNexus</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your credentials to access your dashboard.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#172B4D]"
              >
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@medinexus.local"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#172B4D]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/20"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-11 w-full bg-[#155EEF] text-sm font-semibold text-white hover:bg-[#1149C0]"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New patient?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#155EEF] hover:underline"
            >
              Create a patient account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
