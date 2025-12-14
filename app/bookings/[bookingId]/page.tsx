import Link from "next/link";

import { BookingDetails } from "./booking-details";

export default async function BookingPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-16">
      <header className="space-y-2">
        <div className="text-sm">
          <Link className="underline" href="/">
            ← Back
          </Link>
        </div>
        <h1 className="text-2xl font-semibold">Booking</h1>
      </header>

      <BookingDetails bookingId={bookingId} />
    </main>
  );
}
