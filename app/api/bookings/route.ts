import { NextResponse } from "next/server";

import { createAppSbpGateway, createAppStore } from "@/lib/app/deps";
import { createBookingWithPendingPayment } from "@/lib/payments/paymentService";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { hotelId?: string; amount?: number }
    | null;

  if (!body?.hotelId) {
    return NextResponse.json({ error: "hotelId is required" }, { status: 400 });
  }

  const amount = typeof body.amount === "number" && body.amount > 0 ? body.amount : 1000;

  const store = createAppStore();
  const sbp = createAppSbpGateway();

  const { booking, payment } = await createBookingWithPendingPayment({
    store,
    sbp,
    input: { hotelId: body.hotelId, amount },
  });

  return NextResponse.json({ booking, payment }, { status: 201 });
}
