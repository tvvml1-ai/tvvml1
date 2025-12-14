import { randomUUID } from "crypto";

export type SbpExternalStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "EXPIRED";

export interface CreateSbpOrderParams {
  paymentId: string;
  amount: number;
  currency: "RUB";
  description: string;
}

export interface CreateSbpOrderResult {
  sbpOrderId: string;
  paymentUrl: string;
  qrPayload: string;
}

export interface SbpGateway {
  createOrder(params: CreateSbpOrderParams): Promise<CreateSbpOrderResult>;
  getOrderStatus(params: { sbpOrderId: string }): Promise<SbpExternalStatus>;
}

export class SandboxSbpGateway implements SbpGateway {
  constructor(private readonly baseUrl: string) {}

  async createOrder(params: CreateSbpOrderParams): Promise<CreateSbpOrderResult> {
    const sbpOrderId = randomUUID();

    const paymentUrl = new URL(`/sbp/pay/${params.paymentId}`, this.baseUrl).toString();
    const qrPayload = paymentUrl;

    return { sbpOrderId, paymentUrl, qrPayload };
  }

  async getOrderStatus(): Promise<SbpExternalStatus> {
    return "PENDING";
  }
}

export function createDefaultSbpGateway(): SbpGateway {
  const baseUrl = process.env.SBP_SANDBOX_BASE_URL ?? "http://localhost:3000";
  return new SandboxSbpGateway(baseUrl);
}
