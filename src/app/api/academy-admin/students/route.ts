import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  registerAcademyStudentSchema,
  updateAcademyStudentSchema,
} from "@/modules/academy/academy.schema";
import {
  registerStudentInAcademy,
  updateStudentInAcademy,
} from "@/modules/academy/academy-admin.service";

export const dynamic = "force-dynamic";

const patchStudentBodySchema = updateAcademyStudentSchema.extend({
  studentId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const input = registerAcademyStudentSchema.parse(await req.json());
    const student = await registerStudentInAcademy(ctx.session.user.id, ctx.academyId, input);
    return apiOk({ student }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}

export async function PATCH(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const body = patchStudentBodySchema.parse(await req.json());
    const { studentId, ...updates } = body;
    const student = await updateStudentInAcademy(
      ctx.session.user.id,
      ctx.academyId,
      studentId,
      updates,
    );
    return apiOk({ student }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
