import { NextResponse } from "next/server";

import { getSbpWebhookSecret, createAppStore } from "@/lib/app/deps";
import { processSbpWebhookEvent } from "@/lib/payments/paymentService";
import { parseAndVerifySbpWebhook } from "@/lib/sbp/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signatureHeader = request.headers.get("x-sbp-signature");

  const secret = getSbpWebhookSecret();

  let event;
  try {
    ({ event } = parseAndVerifySbpWebhook({ rawBody, signatureHeader, secret }));
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message ?? "Invalid webhook" },
      { status: 401 }
    );
  }

  const store = createAppStore();

  const result = await processSbpWebhookEvent({ store, event });
  if (!result) {
    console.info("SBP webhook received for unknown payment", event);
    return NextResponse.json({ ok: true, ignored: true });
  }

  console.info("SBP webhook processed", {
    eventId: event.eventId,
    type: event.type,
    paymentId: result.payment.id,
    bookingId: result.booking.id,
    paymentStatus: result.payment.status,
    bookingStatus: result.booking.status,
  });

  return NextResponse.json({ ok: true });
}
