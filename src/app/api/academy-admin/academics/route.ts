import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  assignStudentBatchSchema,
  createAcademyCourseSchema,
  createAcademySessionSchema,
  updateBatchSchema,
  upsertBatchSchema,
  upsertTeacherProfileSchema,
} from "@/modules/academy/academy.schema";
import {
  assignStudentEnrollmentInAcademy,
  createAcademyCourse,
  createBatchInAcademy,
  createSessionInAcademy,
  createTeacherInAcademy,
  updateBatchInAcademy,
} from "@/modules/academy/academy-admin.service";

export const dynamic = "force-dynamic";

const academicMutationSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("CREATE_COURSE"), data: createAcademyCourseSchema }),
  z.object({ action: z.literal("CREATE_BATCH"), data: upsertBatchSchema }),
  z.object({ action: z.literal("UPDATE_BATCH"), data: updateBatchSchema }),
  z.object({ action: z.literal("CREATE_TEACHER"), data: upsertTeacherProfileSchema }),
  z.object({ action: z.literal("ASSIGN_ENROLLMENT"), data: assignStudentBatchSchema }),
  z.object({ action: z.literal("CREATE_SESSION"), data: createAcademySessionSchema }),
]);

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const payload = academicMutationSchema.parse(await req.json());

    let result: unknown;
    switch (payload.action) {
      case "CREATE_COURSE":
        result = await createAcademyCourse(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "CREATE_BATCH":
        result = await createBatchInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "UPDATE_BATCH":
        result = await updateBatchInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "CREATE_TEACHER":
        result = await createTeacherInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "ASSIGN_ENROLLMENT":
        result = await assignStudentEnrollmentInAcademy(
          ctx.session.user.id,
          ctx.academyId,
          payload.data,
        );
        break;
      case "CREATE_SESSION":
        result = await createSessionInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
    }

    return apiOk({ item: result }, { status: payload.action === "UPDATE_BATCH" ? 200 : 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
