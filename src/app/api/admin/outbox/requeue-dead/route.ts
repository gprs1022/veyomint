import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { requeueDeadOutboxJobs } from "@/modules/admin/admin.service";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await requireAdmin();
  const requeued = await requeueDeadOutboxJobs(session.user.id);
  return NextResponse.json({ ok: true, requeued });
}