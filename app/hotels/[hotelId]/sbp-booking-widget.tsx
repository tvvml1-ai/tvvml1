"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

type BookingStatus = "HOLD" | "CONFIRMED" | "CANCELLED";
type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";

interface BookingDto {
  id: string;
  status: BookingStatus;
}

interface PaymentDto {
  id: string;
  status: PaymentStatus;
  paymentUrl: string | null;
  qrPayload: string | null;
}

export function SbpBookingWidget({ hotelId }: { hotelId: string }) {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [payment, setPayment] = useState<PaymentDto | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const pollingRef = useRef<number | null>(null);

  const paymentUrl = useMemo(() => payment?.paymentUrl ?? null, [payment]);

  useEffect(() => {
    if (!payment?.qrPayload) {
      setQrDataUrl(null);
      return;
    }

    let cancelled = false;

    QRCode.toDataURL(payment.qrPayload, { margin: 1, width: 240 })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [payment?.qrPayload]);

  useEffect(() => {
    async function poll(paymentId: string) {
      const res = await fetch(`/api/payments/${paymentId}`, { cache: "no-store" });
      if (!res.ok) return;

      const json = (await res.json()) as { payment: PaymentDto; booking: BookingDto | null };
      setPayment(json.payment);
      if (json.booking) setBooking(json.booking);
    }

    if (!payment?.id) return;

    if (pollingRef.current) window.clearInterval(pollingRef.current);

    poll(payment.id);

    pollingRef.current = window.setInterval(() => {
      poll(payment.id);
    }, 2000);

    return () => {
      if (pollingRef.current) window.clearInterval(pollingRef.current);
      pollingRef.current = null;
    };
  }, [payment?.id]);

  useEffect(() => {
    if (!payment) return;
    if (payment.status === "PENDING") return;

    if (pollingRef.current) window.clearInterval(pollingRef.current);
    pollingRef.current = null;
  }, [payment]);

  async function createBooking() {
    setIsCreating(true);
    setError(null);
    setBooking(null);
    setPayment(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ hotelId, amount: 1000 }),
      });

      const json = (await res.json()) as { booking?: BookingDto; payment?: PaymentDto; error?: string };

      if (!res.ok || !json.booking || !json.payment) {
        throw new Error(json.error ?? "Failed to create booking");
      }

      setBooking(json.booking);
      setPayment(json.payment);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsCreating(false);
    }
  }

  async function completeSandbox(outcome: "succeeded" | "failed") {
    if (!payment?.id) return;

    await fetch("/api/sbp/sandbox/complete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ paymentId: payment.id, outcome }),
    });
  }

  return (
    <div className="space-y-4">
      {!payment && (
        <button
          className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          onClick={createBooking}
          disabled={isCreating}
        >
          {isCreating ? "Creating…" : "Create booking & pay with SBP"}
        </button>
      )}

      {error && <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>}

      {booking && payment && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm">
                <div>
                  <span className="text-zinc-500">Booking:</span> {booking.id}
                </div>
                <div>
                  <span className="text-zinc-500">Booking status:</span> {booking.status}
                </div>
                <div>
                  <span className="text-zinc-500">Payment status:</span> {payment.status}
                </div>
              </div>

              {paymentUrl && (
                <div className="space-y-2">
                  <a className="underline" href={paymentUrl} target="_blank" rel="noreferrer">
                    Open SBP payment page
                  </a>
                  <div className="text-xs text-zinc-500">
                    For the demo, you can also use the buttons below to simulate success/failure.
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="rounded border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                      onClick={() => void completeSandbox("succeeded")}
                      disabled={payment.status !== "PENDING"}
                    >
                      Simulate success
                    </button>
                    <button
                      className="rounded border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                      onClick={() => void completeSandbox("failed")}
                      disabled={payment.status !== "PENDING"}
                    >
                      Simulate failure
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center rounded border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="SBP QR" src={qrDataUrl} className="h-[240px] w-[240px]" />
              ) : (
                <div className="text-sm text-zinc-500">QR will appear here</div>
              )}
            </div>
          </div>

          {payment.status === "SUCCEEDED" && (
            <div className="rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
              Payment succeeded. Booking is confirmed. <Link className="underline" href={`/bookings/${booking.id}`}>Open booking</Link>
            </div>
          )}

          {(payment.status === "FAILED" || payment.status === "EXPIRED") && (
            <div className="space-y-3">
              <div className="rounded border border-orange-300 bg-orange-50 px-3 py-2 text-sm text-orange-800">
                Payment {payment.status.toLowerCase()}. Booking cancelled.
              </div>
              <button
                className="rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
                onClick={createBooking}
              >
                Try again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
