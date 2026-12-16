import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAcademyAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  createAnnouncementSchema,
  createAssessmentSchema,
  createAssignmentSchema,
  createFeeInvoiceSchema,
  createStudyMaterialSchema,
  gradeAssignmentSchema,
  issueCertificateSchema,
  markAttendanceSchema,
  replySupportTicketSchema,
  updateFeeInvoiceSchema,
} from "@/modules/academy/academy.schema";
import {
  createAssessmentInAcademy,
  createAssignmentInAcademy,
  createInvoiceInAcademy,
  createMaterialInAcademy,
  gradeSubmissionInAcademy,
  issueCertificateInAcademy,
  markAttendanceInAcademy,
  replySupportTicketInAcademy,
  updateInvoiceInAcademy,
} from "@/modules/academy/academy-admin.service";
import { createPlatformAnnouncement } from "@/modules/academy/super-admin.service";

export const dynamic = "force-dynamic";

const lmsMutationSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("CREATE_MATERIAL"), data: createStudyMaterialSchema }),
  z.object({ action: z.literal("MARK_ATTENDANCE"), data: markAttendanceSchema }),
  z.object({ action: z.literal("CREATE_ASSIGNMENT"), data: createAssignmentSchema }),
  z.object({ action: z.literal("GRADE_SUBMISSION"), data: gradeAssignmentSchema }),
  z.object({ action: z.literal("CREATE_ASSESSMENT"), data: createAssessmentSchema }),
  z.object({ action: z.literal("CREATE_INVOICE"), data: createFeeInvoiceSchema }),
  z.object({
    action: z.literal("UPDATE_INVOICE"),
    invoiceId: z.string().uuid(),
    data: updateFeeInvoiceSchema,
  }),
  z.object({ action: z.literal("ISSUE_CERTIFICATE"), data: issueCertificateSchema }),
  z.object({
    action: z.literal("POST_ANNOUNCEMENT"),
    data: createAnnouncementSchema.omit({ academyId: true }),
  }),
  z.object({
    action: z.literal("REPLY_TICKET"),
    ticketId: z.string().uuid(),
    data: replySupportTicketSchema,
  }),
]);

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("x-request-id") ?? undefined;
  try {
    const ctx = await requireAcademyAdmin();
    const payload = lmsMutationSchema.parse(await req.json());

    let result: unknown;
    switch (payload.action) {
      case "CREATE_MATERIAL":
        result = await createMaterialInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "MARK_ATTENDANCE":
        result = await markAttendanceInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "CREATE_ASSIGNMENT":
        result = await createAssignmentInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "GRADE_SUBMISSION":
        result = await gradeSubmissionInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "CREATE_ASSESSMENT":
        result = await createAssessmentInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "CREATE_INVOICE":
        result = await createInvoiceInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "UPDATE_INVOICE":
        result = await updateInvoiceInAcademy(
          ctx.session.user.id,
          ctx.academyId,
          payload.invoiceId,
          payload.data,
        );
        break;
      case "ISSUE_CERTIFICATE":
        result = await issueCertificateInAcademy(ctx.session.user.id, ctx.academyId, payload.data);
        break;
      case "POST_ANNOUNCEMENT":
        result = await createPlatformAnnouncement(ctx.session.user.id, {
          ...payload.data,
          academyId: ctx.academyId,
        });
        break;
      case "REPLY_TICKET":
        result = await replySupportTicketInAcademy(
          ctx.session.user.id,
          ctx.academyId,
          payload.ticketId,
          payload.data,
        );
        break;
    }

    return apiOk({ item: result }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
  } catch (err) {
    return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
  }
}
