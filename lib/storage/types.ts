export type BookingStatus = "HOLD" | "CONFIRMED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";

export type PaymentAuditEventType =
  | "order_created"
  | "webhook_received"
  | "payment_succeeded"
  | "payment_failed"
  | "payment_expired"
  | "status_polled";

export interface PaymentAuditEvent {
  id: string;
  type: PaymentAuditEventType;
  createdAt: string;
  payload?: unknown;
}

export interface Booking {
  id: string;
  hotelId: string;
  status: BookingStatus;
  paymentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  status: PaymentStatus;
  sbpOrderId: string | null;
  paymentUrl: string | null;
  qrPayload: string | null;
  amount: number;
  currency: "RUB";
  createdAt: string;
  updatedAt: string;
  auditTrail: PaymentAuditEvent[];
  processedWebhookEventIds: string[];
  lastCheckedAt: string | null;
}

export interface DatabaseSnapshot {
  bookings: Record<string, Booking>;
  payments: Record<string, Payment>;
}
