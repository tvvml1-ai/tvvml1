import Link from "next/link";

import { SbpBookingWidget } from "./sbp-booking-widget";

export default async function HotelPage({
  params,
}: {
  params: Promise<{ hotelId: string }>;
}) {
  const { hotelId } = await params;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="space-y-3">
        <div className="text-sm">
          <Link className="underline" href="/">
            ← Back
          </Link>
        </div>
        <h1 className="text-2xl font-semibold">Hotel: {hotelId}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Bookings are created in HOLD until the SBP payment succeeds.
        </p>
      </header>

      <section className="rounded border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-black">
        <h2 className="text-lg font-medium">Book a room</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Demo price: 1 000 ₽
        </p>
        <div className="mt-4">
          <SbpBookingWidget hotelId={hotelId} />
        </div>
      </section>
    </main>
  );
}
