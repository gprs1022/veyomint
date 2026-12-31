import { NextRequest } from "next/server";
import {
  apiOk,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
  UnauthorizedError,
} from "@/lib/http";
import { reconcileStalePendingPayments } from "@/modules/billing/reconcile-payments.service";
import { verifyCronBearerHeader } from "@/modules/cms/outbox.service";

export const dynamic = "force-dynamic";

async function handleReconcile(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const authorized = verifyCronBearerHeader(
      req.headers.get("authorization"),
      process.env.CRON_SECRET,
    );
    if (!authorized) {
      throw new UnauthorizedError("Invalid worker authorization.");
    }

    const summary = await reconcileStalePendingPayments();
    return apiOk(summary, { headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function GET(req: NextRequest) {
  return handleReconcile(req);
}

export async function POST(req: NextRequest) {
  return handleReconcile(req);
}