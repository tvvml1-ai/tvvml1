import type { Booking, BookingStatus, DatabaseSnapshot, Payment, PaymentAuditEvent, PaymentStatus } from "./types";

export interface Store {
  getSnapshot(): Promise<DatabaseSnapshot>;

  createBooking(input: { hotelId: string }): Promise<Booking>;
  setBookingPaymentId(bookingId: string, paymentId: string): Promise<Booking>;
  updateBookingStatus(bookingId: string, status: BookingStatus): Promise<Booking>;
  getBooking(bookingId: string): Promise<Booking | null>;

  createPayment(input: {
    bookingId: string;
    amount: number;
    currency: "RUB";
  }): Promise<Payment>;
  updatePayment(
    paymentId: string,
    patch: Partial<
      Pick<
        Payment,
        | "status"
        | "sbpOrderId"
        | "paymentUrl"
        | "qrPayload"
        | "lastCheckedAt"
        | "processedWebhookEventIds"
        | "auditTrail"
      >
    >
  ): Promise<Payment>;
  getPayment(paymentId: string): Promise<Payment | null>;
  findPaymentBySbpOrderId(sbpOrderId: string): Promise<Payment | null>;

  appendPaymentAudit(paymentId: string, event: PaymentAuditEvent): Promise<Payment>;

  listPendingPayments(): Promise<Payment[]>;
  listPaymentsByStatus(status: PaymentStatus): Promise<Payment[]>;
}

export function nowIso() {
  return new Date().toISOString();
}

export function cloneSnapshot(snapshot: DatabaseSnapshot): DatabaseSnapshot {
  return {
    bookings: { ...snapshot.bookings },
    payments: { ...snapshot.payments },
  };
}
