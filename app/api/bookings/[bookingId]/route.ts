import { NextResponse } from "next/server";

import { createAppStore } from "@/lib/app/deps";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ bookingId: string }> }
) {
  const { bookingId } = await context.params;
  const store = createAppStore();

  const booking = await store.getBooking(bookingId);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const payment = booking.paymentId ? await store.getPayment(booking.paymentId) : null;

  return NextResponse.json({ booking, payment });
}
