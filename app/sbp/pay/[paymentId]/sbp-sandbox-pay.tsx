"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type BookingStatus = "HOLD" | "CONFIRMED" | "CANCELLED";
type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";

interface BookingDto {
  id: string;
  status: BookingStatus;
}

interface PaymentDto {
  id: string;
  bookingId: string;
  status: PaymentStatus;
  amount: number;
}

export function SbpSandboxPay({ paymentId }: { paymentId: string }) {
  const [payment, setPayment] = useState<PaymentDto | null>(null);
  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/payments/${paymentId}`, { cache: "no-store" });
      const json = (await res.json()) as { payment?: PaymentDto; booking?: BookingDto; error?: string };

      if (!res.ok || !json.payment) {
        setError(json.error ?? "Payment not found");
        return;
      }

      setPayment(json.payment);
      if (json.booking) setBooking(json.booking);
    }

    void load();
  }, [paymentId]);

  async function complete(outcome: "succeeded" | "failed") {
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/sbp/sandbox/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paymentId, outcome }),
      });

      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Failed to complete payment");

      const refreshed = await fetch(`/api/payments/${paymentId}`, { cache: "no-store" });
      const refreshedJson = (await refreshed.json()) as { payment?: PaymentDto; booking?: BookingDto };
      if (refreshedJson.payment) setPayment(refreshedJson.payment);
      if (refreshedJson.booking) setBooking(refreshedJson.booking);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (error) {
    return <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>;
  }

  if (!payment) {
    return <div className="text-sm text-zinc-500">Loading…</div>;
  }

  return (
    <section className="space-y-4 rounded border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
      <div className="space-y-1 text-sm">
        <div>
          <span className="text-zinc-500">Payment:</span> {payment.id}
        </div>
        <div>
          <span className="text-zinc-500">Amount:</span> {payment.amount} ₽
        </div>
        <div>
          <span className="text-zinc-500">Status:</span> {payment.status}
        </div>
        {booking && (
          <div>
            <span className="text-zinc-500">Booking status:</span> {booking.status}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <button
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          onClick={() => void complete("succeeded")}
          disabled={isSubmitting || payment.status !== "PENDING"}
        >
          Pay
        </button>
        <button
          className="rounded border border-zinc-200 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-800"
          onClick={() => void complete("failed")}
          disabled={isSubmitting || payment.status !== "PENDING"}
        >
          Fail
        </button>
      </div>

      {booking && (
        <div className="text-sm">
          <Link className="underline" href={`/bookings/${booking.id}`}>
            View booking
          </Link>
        </div>
      )}
    </section>
  );
}
