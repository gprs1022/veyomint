import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const str = neutralized.replace(/"/g, '""');
  return `"${str}"`;
}

export async function GET(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const enrollments = await prisma.enrollment.findMany({
      where: { academyId: ctx.academyId },
      orderBy: { enrolledAt: "desc" },
      take: 500,
      select: {
        status: true,
        source: true,
        enrolledAt: true,
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
        batch: { select: { name: true, code: true } },
        order: { select: { receiptNumber: true, totalAmountMinor: true, currency: true } },
      },
    });

    const header = [
      "Student Name",
      "Email",
      "Course",
      "Batch",
      "Status",
      "Source",
      "Receipt Number",
      "Amount",
      "Enrolled At",
    ].join(",");

    const lines = enrollments.map((row) =>
      [
        csvCell(row.user.name),
        csvCell(row.user.email),
        csvCell(row.course.title),
        csvCell(row.batch?.name ?? "Default"),
        csvCell(row.status),
        csvCell(row.source),
        csvCell(row.order?.receiptNumber ?? "ADMIN"),
        csvCell(
          row.order
            ? `${(row.order.totalAmountMinor / 100).toFixed(2)} ${row.order.currency.trim()}`
            : "0.00 INR",
        ),
        csvCell(row.enrolledAt.toISOString()),
      ].join(","),
    );

    const csv = [header, ...lines].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        ...PRIVATE_NO_STORE_HEADERS,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${ctx.academy.slug}-enrollments-report.csv"`,
      },
    });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
