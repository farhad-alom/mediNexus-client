"use client";

import { useEffect, useState, type FormEvent } from "react";
import { UserCheck } from "lucide-react";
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
        title: "Profile updated",
        description: "Your contact details have been saved.",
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
          <CardTitle>My Profile</CardTitle>
          <CardDescription>Update your name and contact phone number.</CardDescription>
        </div>
        <Badge variant="success">
          <UserCheck className="h-3 w-3" />
          Verified
        </Badge>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingSkeleton rows={2} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProfile} />
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-semibold text-[#667085]"
              >
                Email (read-only)
              </label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={profile?.email ?? ""}
                className="mt-1 w-full rounded-lg border border-[#E4E7EC] bg-[#F1F5F9] px-3 py-2 text-xs text-[#667085]"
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
                Phone Number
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
              className="w-full bg-[#155EEF] text-white hover:bg-[#0B1F45]"
            >
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
