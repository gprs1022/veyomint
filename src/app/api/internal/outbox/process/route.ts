import { NextRequest } from "next/server";
import {
  apiOk,
  handleApiError,
  PRIVATE_NO_STORE_HEADERS,
  UnauthorizedError,
} from "@/lib/http";
import {
  processOutboxBatch,
  verifyCronBearerHeader,
} from "@/modules/cms/outbox.service";

export const dynamic = "force-dynamic";

async function handleOutboxTrigger(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const authorized = verifyCronBearerHeader(
      req.headers.get("authorization"),
      process.env.CRON_SECRET,
    );
    if (!authorized) {
      throw new UnauthorizedError("Invalid worker authorization.");
    }

    const summary = await processOutboxBatch();
    return apiOk(summary, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function GET(req: NextRequest) {
  return handleOutboxTrigger(req);
}

export async function POST(req: NextRequest) {
  return handleOutboxTrigger(req);
}
