import Razorpay from "razorpay";
import { verifyHmacSha256Hex } from "@/lib/crypto";
import { AppError } from "@/lib/http";
import { logger } from "@/lib/logger";

export type RazorpayKeyMode = "test" | "live" | "unconfigured";

export function getRazorpayKeyMode(keyId = process.env.RAZORPAY_KEY_ID ?? ""): RazorpayKeyMode {
  const trimmed = keyId.trim();
  if (!trimmed) return "unconfigured";
  if (trimmed.startsWith("rzp_test_")) return "test";
  if (trimmed.startsWith("rzp_live_")) return "live";
  return "unconfigured";
}

export function isRazorpayConfigured(
  keyId = process.env.RAZORPAY_KEY_ID ?? "",
  keySecret = process.env.RAZORPAY_KEY_SECRET ?? "",
): boolean {
  return Boolean(keyId.trim() && keySecret.trim());
}

export interface GatewayOrderResult {
  provider: "razorpay";
  providerOrderId: string;
  publicKeyId: string;
}

export interface RazorpayCapturedPayment {
  providerPaymentId: string;
  amountMinor: number;
  currency: string;
  status: string;
}

export interface PaymentProvider {
  createOrder(params: {
    amountMinor: number;
    currency: string;
    receipt: string;
    notes: Record<string, string>;
  }): Promise<GatewayOrderResult>;
  fetchCapturedPaymentsForOrder(providerOrderId: string): Promise<RazorpayCapturedPayment[]>;
  verifyCheckoutSignature(params: {
    providerOrderId: string;
    providerPaymentId: string;
    signature: string;
  }): boolean;
  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean;
}

export class RazorpayPaymentProvider implements PaymentProvider {
  private readonly keyId: string;
  private readonly keySecret: string;
  private readonly webhookSecret: string;

  constructor(config?: {
    keyId?: string;
    keySecret?: string;
    webhookSecret?: string;
  }) {
    this.keyId = (config?.keyId ?? process.env.RAZORPAY_KEY_ID ?? "").trim();
    this.keySecret = (config?.keySecret ?? process.env.RAZORPAY_KEY_SECRET ?? "").trim();
    this.webhookSecret = (
      config?.webhookSecret ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? ""
    ).trim();
  }

  private assertConfigured() {
    if (!this.keyId || !this.keySecret) {
      throw new AppError(
        503,
        "INTERNAL_ERROR",
        "Payment gateway is not configured yet. Please contact support.",
      );
    }
  }

  async createOrder(params: {
    amountMinor: number;
    currency: string;
    receipt: string;
    notes: Record<string, string>;
  }): Promise<GatewayOrderResult> {
    this.assertConfigured();
    const client = new Razorpay({
      key_id: this.keyId,
      key_secret: this.keySecret,
    });

    let created: { id: string };
    try {
      created = (await client.orders.create({
        amount: params.amountMinor,
        currency: params.currency.trim().toUpperCase(),
        receipt: params.receipt.slice(0, 40),
        notes: params.notes,
      })) as { id: string };
    } catch (err) {
      logger.error({ err, receipt: params.receipt, amountMinor: params.amountMinor }, "Razorpay order create failed");
      const detail =
        err && typeof err === "object" && "error" in err && err.error && typeof err.error === "object"
          ? String((err.error as { description?: string }).description ?? "")
          : "";
      throw new AppError(
        502,
        "INTERNAL_ERROR",
        detail
          ? `Payment could not be started: ${detail}`
          : "Payment could not be started. Check Razorpay test keys in .env or try again.",
      );
    }

    return {
      provider: "razorpay",
      providerOrderId: created.id,
      publicKeyId: this.keyId,
    };
  }

  async fetchCapturedPaymentsForOrder(providerOrderId: string): Promise<RazorpayCapturedPayment[]> {
    this.assertConfigured();
    const client = new Razorpay({
      key_id: this.keyId,
      key_secret: this.keySecret,
    });
    try {
      const response = (await client.orders.fetchPayments(providerOrderId)) as {
        items?: Array<{
          id?: string;
          amount?: number;
          currency?: string;
          status?: string;
        }>;
      };
      return (response.items ?? [])
        .filter((item) => item.status === "captured" && item.id)
        .map((item) => ({
          providerPaymentId: item.id!,
          amountMinor: item.amount ?? 0,
          currency: (item.currency ?? "INR").trim().toUpperCase(),
          status: item.status ?? "captured",
        }));
    } catch (err) {
      logger.warn({ err, providerOrderId }, "Razorpay fetchPayments failed during reconciliation");
      return [];
    }
  }

  verifyCheckoutSignature(params: {
    providerOrderId: string;
    providerPaymentId: string;
    signature: string;
  }): boolean {
    if (!this.keySecret) return false;
    const payload = `${params.providerOrderId}|${params.providerPaymentId}`;
    return verifyHmacSha256Hex(payload, this.keySecret, params.signature);
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
    if (!this.webhookSecret || !signatureHeader) return false;
    return verifyHmacSha256Hex(rawBody, this.webhookSecret, signatureHeader);
  }
}
