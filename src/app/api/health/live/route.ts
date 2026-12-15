import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Liveness probe: confirms the Node/Next process can serve requests without touching Postgres.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      data: {
        status: "live",
        timestamp: new Date().toISOString(),
      },
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    },
  );
}
