"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingSkeleton } from "@/components/ui/state-views";
import { useToast } from "@/components/ui/toast";
import { apiFetch, ApiClientError } from "@/lib/api";

interface PatientProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function PatientProfileCard() {
  const { refreshUser } = useAuth();
  const { toast } = useToast();

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ patient: PatientProfile }>("/patients/me");
      setProfile(res.data.patient);
      setName(res.data.patient.name);
      setPhone(res.data.patient.phone ?? "");
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load patient profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await apiFetch<{ patient: PatientProfile }>("/patients/me");
        if (!active) return;
        setProfile(res.data.patient);
        setName(res.data.patient.name);
        setPhone(res.data.patient.phone ?? "");
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Failed to load patient profile."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ patient: PatientProfile }>("/patients/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() ? phone.trim() : null,
        }),
      });
      setProfile(res.data.patient);
      await refreshUser();
      toast({
        title: "Contact info updated",
        description: "Your profile details have been saved.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Update failed",
        description:
          err instanceof ApiClientError ? err.message : "Could not update profile.",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>My Profile &amp; Contact Details</CardTitle>
          <CardDescription>Patient self-service record (Dhaka Main Branch)</CardDescription>
        </div>
        {profile && (
          <Badge variant="outline" className="font-mono text-[11px]">
            ID: {profile.id.slice(-8).toUpperCase()}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProfile} />
        ) : (
          <>
            {/* Stitch Phase 07 Identity Summary Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] p-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#006A62] text-sm font-bold text-white">
                  {getInitials(profile?.name ?? "PT")}
                </span>
                <div>
                  <p className="font-heading text-sm font-bold text-[#0B1F45]">
                    {profile?.name}
                  </p>
                  <p className="text-xs text-[#667085]">Dhaka Main Branch</p>
                </div>
              </div>
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" />
                Identity Verified
              </Badge>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-[#0B1F45]"
                >
                  Registered Email (read-only)
                </label>
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={profile?.email ?? ""}
                  className="mt-1 w-full rounded-lg border border-[#E4E7EC] bg-[#F1F5F9] px-3 py-2 font-mono text-xs text-[#667085]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-[#0B1F45]"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold text-[#0B1F45]"
                >
                  Mobile Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+8801700000000"
                  className="mt-1 w-full rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#EAF2FF]"
                />
              </div>

              <Button
                type="submit"
                disabled={saving}
                className="w-full gap-1.5 bg-[#155EEF] text-white hover:bg-[#0B1F45]"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Update Contact Info"}
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}
