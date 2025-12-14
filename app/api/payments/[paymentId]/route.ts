import { NextResponse } from "next/server";

import { createAppStore } from "@/lib/app/deps";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ paymentId: string }> }
) {
  const { paymentId } = await context.params;
  const store = createAppStore();

  const payment = await store.getPayment(paymentId);
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  const booking = await store.getBooking(payment.bookingId);

  return NextResponse.json({ payment, booking });
}
