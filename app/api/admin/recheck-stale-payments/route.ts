import { NextResponse } from "next/server";

import { createAppStore } from "@/lib/app/deps";
import { recheckStalePayments } from "@/lib/payments/paymentService";

export const runtime = "nodejs";

export async function POST() {
  const store = createAppStore();
  const { expiredPaymentIds } = await recheckStalePayments({
    store,
    maxPendingAgeMs: 15 * 60 * 1000,
  });

  return NextResponse.json({ ok: true, expiredPaymentIds });
}
