import { randomUUID } from "crypto";

import type { SbpGateway } from "../sbp/gateway";
import { nowIso, type Store } from "../storage/store";
import type { Booking, Payment, PaymentAuditEventType, PaymentStatus } from "../storage/types";

export interface CreateBookingWithPaymentInput {
  hotelId: string;
  amount: number;
  description?: string;
}

export async function createBookingWithPendingPayment(deps: {
  store: Store;
  sbp: SbpGateway;
  input: CreateBookingWithPaymentInput;
}): Promise<{ booking: Booking; payment: Payment }> {
  const booking = await deps.store.createBooking({ hotelId: deps.input.hotelId });

  const payment = await deps.store.createPayment({
    bookingId: booking.id,
    amount: deps.input.amount,
    currency: "RUB",
  });

  const linkedBooking = await deps.store.setBookingPaymentId(booking.id, payment.id);

  const sbpOrder = await deps.sbp.createOrder({
    paymentId: payment.id,
    amount: payment.amount,
    currency: payment.currency,
    description: deps.input.description ?? `Hotel booking ${linkedBooking.id}`,
  });

  const updatedPayment = await deps.store.updatePayment(payment.id, {
    sbpOrderId: sbpOrder.sbpOrderId,
    paymentUrl: sbpOrder.paymentUrl,
    qrPayload: sbpOrder.qrPayload,
  });

  const auditedPayment = await deps.store.appendPaymentAudit(updatedPayment.id, {
    id: randomUUID(),
    type: "order_created",
    createdAt: nowIso(),
    payload: {
      sbpOrderId: sbpOrder.sbpOrderId,
      paymentUrl: sbpOrder.paymentUrl,
    },
  });

  return { booking: linkedBooking, payment: auditedPayment };
}

export type SbpWebhookEventType =
  | "payment.succeeded"
  | "payment.failed"
  | "payment.expired";

export interface SbpWebhookEvent {
  eventId: string;
  type: SbpWebhookEventType;
  paymentId?: string;
  sbpOrderId?: string;
  occurredAt: string;
  raw?: unknown;
}

export async function processSbpWebhookEvent(deps: {
  store: Store;
  event: SbpWebhookEvent;
}): Promise<{ payment: Payment; booking: Booking } | null> {
  const payment = deps.event.paymentId
    ? await deps.store.getPayment(deps.event.paymentId)
    : deps.event.sbpOrderId
      ? await deps.store.findPaymentBySbpOrderId(deps.event.sbpOrderId)
      : null;

  if (!payment) return null;

  await deps.store.appendPaymentAudit(payment.id, {
    id: randomUUID(),
    type: "webhook_received",
    createdAt: nowIso(),
    payload: deps.event.raw,
  });

  if (payment.processedWebhookEventIds.includes(deps.event.eventId)) {
    const booking = await deps.store.getBooking(payment.bookingId);
    if (!booking) throw new Error(`Booking not found: ${payment.bookingId}`);
    return { payment, booking };
  }

  const next: {
    paymentStatus: PaymentStatus;
    bookingStatus: Booking["status"];
    auditType: PaymentAuditEventType;
  } =
    deps.event.type === "payment.succeeded"
      ? { paymentStatus: "SUCCEEDED", bookingStatus: "CONFIRMED", auditType: "payment_succeeded" }
      : deps.event.type === "payment.failed"
        ? { paymentStatus: "FAILED", bookingStatus: "CANCELLED", auditType: "payment_failed" }
        : { paymentStatus: "EXPIRED", bookingStatus: "CANCELLED", auditType: "payment_expired" };

  const updatedPayment = await deps.store.updatePayment(payment.id, {
    status: next.paymentStatus,
    processedWebhookEventIds: [...payment.processedWebhookEventIds, deps.event.eventId],
  });

  await deps.store.appendPaymentAudit(updatedPayment.id, {
    id: randomUUID(),
    type: next.auditType,
    createdAt: nowIso(),
    payload: { occurredAt: deps.event.occurredAt, type: deps.event.type },
  });

  const updatedBooking = await deps.store.updateBookingStatus(payment.bookingId, next.bookingStatus);

  return { payment: updatedPayment, booking: updatedBooking };
}

export async function recheckStalePayments(deps: {
  store: Store;
  maxPendingAgeMs: number;
  now?: Date;
}): Promise<{ expiredPaymentIds: string[] }> {
  const now = deps.now ?? new Date();
  const pending = await deps.store.listPendingPayments();

  const expiredPaymentIds: string[] = [];

  for (const payment of pending) {
    const createdAt = new Date(payment.createdAt);
    if (Number.isNaN(createdAt.getTime())) continue;

    if (now.getTime() - createdAt.getTime() < deps.maxPendingAgeMs) continue;

    const eventId = randomUUID();

    await processSbpWebhookEvent({
      store: deps.store,
      event: {
        eventId,
        type: "payment.expired",
        paymentId: payment.id,
        occurredAt: now.toISOString(),
        raw: { reason: "stale_payment_recheck" },
      },
    });

    expiredPaymentIds.push(payment.id);
  }

  return { expiredPaymentIds };
}
