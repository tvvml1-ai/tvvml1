import { describe, expect, it } from "vitest";

import { SandboxSbpGateway } from "../sbp/gateway";
import { createInMemoryStore } from "../storage/inMemoryStore";
import { nowIso } from "../storage/store";
import {
  createBookingWithPendingPayment,
  processSbpWebhookEvent,
  recheckStalePayments,
} from "./paymentService";

describe("paymentService", () => {
  it("creates booking in HOLD with pending payment and SBP URL/QR", async () => {
    const store = createInMemoryStore();
    const sbp = new SandboxSbpGateway("http://localhost:3000");

    const { booking, payment } = await createBookingWithPendingPayment({
      store,
      sbp,
      input: { hotelId: "hotel-1", amount: 1000 },
    });

    expect(booking.status).toBe("HOLD");
    expect(booking.paymentId).toBe(payment.id);

    expect(payment.status).toBe("PENDING");
    expect(payment.paymentUrl).toMatch(new RegExp(`/sbp/pay/${payment.id}$`));
    expect(payment.qrPayload).toBe(payment.paymentUrl);
    expect(payment.auditTrail.some((e) => e.type === "order_created")).toBe(true);
  });

  it("processes webhook idempotently", async () => {
    const store = createInMemoryStore();
    const sbp = new SandboxSbpGateway("http://localhost:3000");

    const { booking, payment } = await createBookingWithPendingPayment({
      store,
      sbp,
      input: { hotelId: "hotel-1", amount: 1000 },
    });

    const event = {
      eventId: "evt-1",
      type: "payment.succeeded" as const,
      paymentId: payment.id,
      occurredAt: nowIso(),
      raw: { test: true },
    };

    const first = await processSbpWebhookEvent({ store, event });
    expect(first?.payment.status).toBe("SUCCEEDED");
    expect(first?.booking.status).toBe("CONFIRMED");

    const second = await processSbpWebhookEvent({ store, event });
    expect(second?.payment.status).toBe("SUCCEEDED");
    expect(second?.booking.status).toBe("CONFIRMED");

    const snap = await store.getSnapshot();
    const persisted = snap.payments[payment.id];
    expect(persisted.processedWebhookEventIds).toEqual(["evt-1"]);

    const successAudits = persisted.auditTrail.filter((e) => e.type === "payment_succeeded");
    expect(successAudits.length).toBe(1);
  });

  it("expires stale pending payments during recheck", async () => {
    const store = createInMemoryStore();
    const sbp = new SandboxSbpGateway("http://localhost:3000");

    const { booking, payment } = await createBookingWithPendingPayment({
      store,
      sbp,
      input: { hotelId: "hotel-1", amount: 1000 },
    });

    const result = await recheckStalePayments({
      store,
      maxPendingAgeMs: 15 * 60 * 1000,
      now: new Date(Date.now() + 30 * 60 * 1000),
    });

    expect(result.expiredPaymentIds).toEqual([payment.id]);

    const updatedPayment = await store.getPayment(payment.id);
    const updatedBooking = await store.getBooking(booking.id);

    expect(updatedPayment?.status).toBe("EXPIRED");
    expect(updatedBooking?.status).toBe("CANCELLED");
  });
});
