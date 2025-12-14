"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type ApiError = {
  error?: {
    message?: string;
    fieldErrors?: Record<string, string[]>;
  };
};

type MeResponse = {
  user: {
    id: string;
    email: string;
    phone: string | null;
    role: string;
  };
  profile: {
    firstName: string | null;
    lastName: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    preferences: Record<string, unknown>;
    passportNumber: string | null;
    passportCountry: string | null;
    passportExpiry: string | null;
  } | null;
};

export default function ProfilePage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [me, setMe] = useState<MeResponse | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [passportNumber, setPassportNumber] = useState("");
  const [passportCountry, setPassportCountry] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const fieldErrors = useMemo(() => error?.error?.fieldErrors ?? {}, [error]);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      setMessage(null);

      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.status === 401) {
        router.replace("/auth/login");
        return;
      }

      const data = (await res.json()) as MeResponse;
      if (!isMounted) return;

      setMe(data);

      setFirstName(data.profile?.firstName ?? "");
      setLastName(data.profile?.lastName ?? "");
      setContactEmail(data.profile?.contactEmail ?? "");
      setContactPhone(data.profile?.contactPhone ?? "");
      setNewsletter(Boolean(data.profile?.preferences?.newsletter));
      setPassportNumber(data.profile?.passportNumber ?? "");
      setPassportCountry(data.profile?.passportCountry ?? "");
      setPassportExpiry(data.profile?.passportExpiry ?? "");

      setIsLoading(false);
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function onLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/auth/login");
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          firstName,
          lastName,
          contactEmail,
          contactPhone,
          preferences: { newsletter },
          passportNumber,
          passportCountry,
          passportExpiry,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as ApiError;
        setError(data);
        return;
      }

      setMessage("Profile updated");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black">
        <div className="mx-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-900">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-6 dark:bg-black">
      <div className="mx-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-sm dark:bg-zinc-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">Your profile</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              Signed in as <span className="font-medium">{me?.user.email}</span>
              {me?.user.phone ? ` (${me.user.phone})` : ""}
            </p>
          </div>

          <button
            className="rounded-md border px-3 py-2 text-sm"
            type="button"
            onClick={onLogout}
          >
            Log out
          </button>
        </div>

        <form className="mt-6 space-y-6" onSubmit={onSave}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">First name</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Last name</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">Contact email</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
              {fieldErrors.contactEmail && (
                <p className="mt-1 text-sm text-red-600">
                  {fieldErrors.contactEmail[0]}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium">Contact phone</label>
              <input
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
              {fieldErrors.contactPhone && (
                <p className="mt-1 text-sm text-red-600">
                  {fieldErrors.contactPhone[0]}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-md border p-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
              />
              Receive newsletter updates
            </label>
          </div>

          <div>
            <h2 className="text-sm font-semibold">Passport</h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium">Number</label>
                <input
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Country</label>
                <input
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                  value={passportCountry}
                  onChange={(e) => setPassportCountry(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Expiry (ISO)</label>
                <input
                  className="mt-1 w-full rounded-md border px-3 py-2 text-sm dark:bg-black"
                  value={passportExpiry}
                  onChange={(e) => setPassportExpiry(e.target.value)}
                  placeholder="YYYY-MM-DD"
                />
              </div>
            </div>
          </div>

          {error?.error?.message && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100">
              {error.error.message}
            </div>
          )}

          {message && (
            <div className="rounded-md bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-100">
              {message}
            </div>
          )}

          <button
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
