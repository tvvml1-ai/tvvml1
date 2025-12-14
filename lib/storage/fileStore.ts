import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

import type { Booking, BookingStatus, DatabaseSnapshot, Payment, PaymentAuditEvent, PaymentStatus } from "./types";
import { nowIso, type Store } from "./store";

const DEFAULT_SNAPSHOT: DatabaseSnapshot = {
  bookings: {},
  payments: {},
};

async function ensureDirExists(filePath: string) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

async function readSnapshot(filePath: string): Promise<DatabaseSnapshot> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as DatabaseSnapshot;
    return {
      bookings: parsed.bookings ?? {},
      payments: parsed.payments ?? {},
    };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return { ...DEFAULT_SNAPSHOT };
    }
    throw err;
  }
}

async function writeSnapshot(filePath: string, snapshot: DatabaseSnapshot) {
  await ensureDirExists(filePath);
  await fs.writeFile(filePath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
}

export function createFileStore(filePath: string): Store {
  let lock: Promise<void> = Promise.resolve();

  async function withLock<T>(fn: () => Promise<T>): Promise<T> {
    const prev = lock;
    let release: () => void;
    lock = new Promise<void>((resolve) => {
      release = resolve;
    });

    await prev;
    try {
      return await fn();
    } finally {
      release!();
    }
  }

  return {
    async getSnapshot() {
      return await withLock(async () => readSnapshot(filePath));
    },

    async createBooking(input) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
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
        await writeSnapshot(filePath, snapshot);
        return booking;
      });
    },

    async setBookingPaymentId(bookingId: string, paymentId: string) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        const existing = snapshot.bookings[bookingId];
        if (!existing) throw new Error(`Booking not found: ${bookingId}`);
        const updated: Booking = { ...existing, paymentId, updatedAt: nowIso() };
        snapshot.bookings[bookingId] = updated;
        await writeSnapshot(filePath, snapshot);
        return updated;
      });
    },

    async updateBookingStatus(bookingId, status: BookingStatus) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        const existing = snapshot.bookings[bookingId];
        if (!existing) throw new Error(`Booking not found: ${bookingId}`);
        const updated: Booking = { ...existing, status, updatedAt: nowIso() };
        snapshot.bookings[bookingId] = updated;
        await writeSnapshot(filePath, snapshot);
        return updated;
      });
    },

    async getBooking(bookingId) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        return snapshot.bookings[bookingId] ?? null;
      });
    },

    async createPayment(input) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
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
        await writeSnapshot(filePath, snapshot);
        return payment;
      });
    },

    async updatePayment(paymentId, patch) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        const existing = snapshot.payments[paymentId];
        if (!existing) throw new Error(`Payment not found: ${paymentId}`);
        const updated: Payment = { ...existing, ...patch, updatedAt: nowIso() };
        snapshot.payments[paymentId] = updated;
        await writeSnapshot(filePath, snapshot);
        return updated;
      });
    },

    async getPayment(paymentId) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        return snapshot.payments[paymentId] ?? null;
      });
    },

    async findPaymentBySbpOrderId(sbpOrderId: string) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        return (
          Object.values(snapshot.payments).find((p) => p.sbpOrderId === sbpOrderId) ?? null
        );
      });
    },

    async appendPaymentAudit(paymentId: string, event: PaymentAuditEvent) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        const existing = snapshot.payments[paymentId];
        if (!existing) throw new Error(`Payment not found: ${paymentId}`);
        const updated: Payment = {
          ...existing,
          auditTrail: [...existing.auditTrail, event],
          updatedAt: nowIso(),
        };
        snapshot.payments[paymentId] = updated;
        await writeSnapshot(filePath, snapshot);
        return updated;
      });
    },

    async listPendingPayments() {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        return Object.values(snapshot.payments).filter((p) => p.status === "PENDING");
      });
    },

    async listPaymentsByStatus(status: PaymentStatus) {
      return await withLock(async () => {
        const snapshot = await readSnapshot(filePath);
        return Object.values(snapshot.payments).filter((p) => p.status === status);
      });
    },
  };
}

export function defaultDbFilePath() {
  return path.join(process.cwd(), ".data", "sbp-db.json");
}
