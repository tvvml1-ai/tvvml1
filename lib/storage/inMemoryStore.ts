import { randomUUID } from "crypto";

import type { Booking, BookingStatus, DatabaseSnapshot, Payment, PaymentAuditEvent, PaymentStatus } from "./types";
import { nowIso, type Store } from "./store";

export function createInMemoryStore(initial?: Partial<DatabaseSnapshot>): Store {
  const snapshot: DatabaseSnapshot = {
    bookings: initial?.bookings ? { ...initial.bookings } : {},
    payments: initial?.payments ? { ...initial.payments } : {},
  };

  const store: Store = {
    async getSnapshot() {
      return {
        bookings: { ...snapshot.bookings },
        payments: { ...snapshot.payments },
      };
    },

    async createBooking(input) {
      const id = randomUUID();
      const createdAt = nowIso();
      const booking: Booking = {
        id,
        hotelId: input.hotelId,
        status: "HOLD",
        paymentId: null,
        createdAt,
        updatedAt: createdAt,
      };
      snapshot.bookings[id] = booking;
      return booking;
    },

    async setBookingPaymentId(bookingId: string, paymentId: string) {
      const existing = snapshot.bookings[bookingId];
      if (!existing) throw new Error(`Booking not found: ${bookingId}`);
      const updated: Booking = { ...existing, paymentId, updatedAt: nowIso() };
      snapshot.bookings[bookingId] = updated;
      return updated;
    },

    async updateBookingStatus(bookingId: string, status: BookingStatus) {
      const existing = snapshot.bookings[bookingId];
      if (!existing) throw new Error(`Booking not found: ${bookingId}`);
      const updated: Booking = { ...existing, status, updatedAt: nowIso() };
      snapshot.bookings[bookingId] = updated;
      return updated;
    },

    async getBooking(bookingId) {
      return snapshot.bookings[bookingId] ?? null;
    },

    async createPayment(input) {
      const id = randomUUID();
      const createdAt = nowIso();
      const payment: Payment = {
        id,
        bookingId: input.bookingId,
        status: "PENDING",
        sbpOrderId: null,
        paymentUrl: null,
        qrPayload: null,
        amount: input.amount,
        currency: input.currency,
        createdAt,
        updatedAt: createdAt,
        auditTrail: [],
        processedWebhookEventIds: [],
        lastCheckedAt: null,
      };
      snapshot.payments[id] = payment;
      return payment;
    },

    async updatePayment(paymentId, patch) {
      const existing = snapshot.payments[paymentId];
      if (!existing) throw new Error(`Payment not found: ${paymentId}`);
      const updated: Payment = {
        ...existing,
        ...patch,
        updatedAt: nowIso(),
      };
      snapshot.payments[paymentId] = updated;
      return updated;
    },

    async getPayment(paymentId) {
      return snapshot.payments[paymentId] ?? null;
    },

    async findPaymentBySbpOrderId(sbpOrderId) {
      return (
        Object.values(snapshot.payments).find((p) => p.sbpOrderId === sbpOrderId) ?? null
      );
    },

    async appendPaymentAudit(paymentId: string, event: PaymentAuditEvent) {
      const existing = snapshot.payments[paymentId];
      if (!existing) throw new Error(`Payment not found: ${paymentId}`);
      const updated: Payment = {
        ...existing,
        auditTrail: [...existing.auditTrail, event],
        updatedAt: nowIso(),
      };
      snapshot.payments[paymentId] = updated;
      return updated;
    },

    async listPendingPayments() {
      return Object.values(snapshot.payments).filter((p) => p.status === "PENDING");
    },

    async listPaymentsByStatus(status: PaymentStatus) {
      return Object.values(snapshot.payments).filter((p) => p.status === status);
    },
  };

  return store;
}
