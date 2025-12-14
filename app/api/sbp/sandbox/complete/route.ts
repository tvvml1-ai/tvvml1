import { randomUUID } from "crypto";

import { NextResponse } from "next/server";

import { createAppStore, getSbpWebhookSecret } from "@/lib/app/deps";
import { processSbpWebhookEvent } from "@/lib/payments/paymentService";
import { computeSbpSignature } from "@/lib/sbp/signature";
import { parseAndVerifySbpWebhook } from "@/lib/sbp/webhook";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { paymentId?: string; outcome?: "succeeded" | "failed" }
    | null;

  if (!body?.paymentId || !body.outcome) {
    return NextResponse.json({ error: "paymentId and outcome are required" }, { status: 400 });
  }

  const store = createAppStore();
  const payment = await store.getPayment(body.paymentId);
  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  const secret = getSbpWebhookSecret();

  const rawBody = JSON.stringify({
    eventId: randomUUID(),
    type: body.outcome === "succeeded" ? "payment.succeeded" : "payment.failed",
    paymentId: payment.id,
    sbpOrderId: payment.sbpOrderId,
    occurredAt: new Date().toISOString(),
  });

  const signatureHeader = computeSbpSignature(secret, rawBody);
  const { event } = parseAndVerifySbpWebhook({ rawBody, signatureHeader, secret });

  const result = await processSbpWebhookEvent({ store, event });

  return NextResponse.json({ ok: true, result });
}
