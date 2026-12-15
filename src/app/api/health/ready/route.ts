import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const DB_CHECK_TIMEOUT_MS = 2000;

/**
 * Readiness probe: verifies PostgreSQL connectivity within a strict 2-second timeout.
 */
export async function GET() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DB_CHECK_TIMEOUT_MS);

  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => {
        controller.signal.addEventListener("abort", () => {
          reject(new Error("PostgreSQL readiness check timed out"));
        });
      }),
    ]);

    return NextResponse.json(
      {
        ok: true,
        data: {
          status: "ready",
          database: "connected",
          timestamp: new Date().toISOString(),
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store, private" },
      },
    );
  } catch (error) {
    logger.error({ err: error }, "Readiness probe failed");
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Database readiness check failed",
        },
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, private" },
      },
    );
  } finally {
    clearTimeout(timer);
  }
}
