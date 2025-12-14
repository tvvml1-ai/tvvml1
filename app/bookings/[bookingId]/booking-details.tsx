"use client";

import { useEffect, useState } from "react";

type BookingStatus = "HOLD" | "CONFIRMED" | "CANCELLED";
type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";

interface BookingDto {
  id: string;
  status: BookingStatus;
  paymentId: string | null;
  hotelId: string;
}

interface PaymentDto {
  id: string;
  status: PaymentStatus;
  paymentUrl: string | null;
}

export function BookingDetails({ bookingId }: { bookingId: string }) {
  const [booking, setBooking] = useState<BookingDto | null>(null);
  const [payment, setPayment] = useState<PaymentDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/bookings/${bookingId}`, { cache: "no-store" });
      const json = (await res.json()) as {
        booking?: BookingDto;
        payment?: PaymentDto | null;
        error?: string;
      };

      if (!res.ok || !json.booking) {
        setError(json.error ?? "Booking not found");
        return;
      }

      setBooking(json.booking);
      setPayment(json.payment ?? null);
    }

    void load();
  }, [bookingId]);

  if (error) {
    return <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>;
  }

  if (!booking) {
    return <div className="text-sm text-zinc-500">Loading…</div>;
  }

  const canReview = booking.status === "CONFIRMED";

  return (
    <div className="space-y-6">
      <section className="rounded border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
        <div className="space-y-1 text-sm">
          <div>
            <span className="text-zinc-500">Booking:</span> {booking.id}
          </div>
          <div>
            <span className="text-zinc-500">Hotel:</span> {booking.hotelId}
          </div>
          <div>
            <span className="text-zinc-500">Status:</span> {booking.status}
          </div>
          {payment && (
            <div>
              <span className="text-zinc-500">Payment status:</span> {payment.status}
            </div>
          )}
          {payment?.paymentUrl && (
            <div>
              <a className="underline" href={payment.paymentUrl} target="_blank" rel="noreferrer">
                Open payment page
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="rounded border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
        <h2 className="text-lg font-medium">Leave a review</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Reviews are available only for confirmed bookings.
        </p>

        {reviewSubmitted ? (
          <div className="mt-3 rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
            Review submitted.
          </div>
        ) : (
          <form
            className="mt-3 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canReview) return;
              setReviewSubmitted(true);
            }}
          >
            <textarea
              className="w-full rounded border border-zinc-200 bg-white p-2 text-sm dark:border-zinc-800 dark:bg-black"
              rows={4}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder={canReview ? "Your review…" : "Booking is not confirmed yet"}
              disabled={!canReview}
            />
            <button
              className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
              type="submit"
              disabled={!canReview || reviewText.trim().length === 0}
            >
              Submit review
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
