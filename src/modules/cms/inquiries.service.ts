import { Prisma, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ConflictError, NotFoundError } from "@/lib/http";
import { resolveInquiryReplyTo } from "@/lib/admin-alert-emails";
import { tryDispatchOutboxJobNow } from "@/modules/cms/outbox.service";
import type {
  CreateInquiryInput,
  CreateJobApplicationInput,
} from "@/modules/cms/inquiries.schema";

/**
 * Persists a contact or product support inquiry and enqueues an async admin alert in `outbox_jobs`.
 * Silently discards honeypot bot submissions while returning a clean synthetic receipt.
 */
export async function submitContactInquiry(
  input: CreateInquiryInput,
  opts?: { userId?: string },
) {
  if (input.website && input.website.trim().length > 0) {
    return {
      inquiryId: "accepted",
      createdAt: new Date().toISOString(),
    };
  }

  const normalizedEmail =
    input.email?.trim().toLowerCase() ||
    `phone-only+${(input.phone ?? "").replace(/\D/g, "") || "unknown"}@inquiries.veyomint.com`;

  const created = await prisma.$transaction(async (tx) => {
    const inquiry = await tx.contactInquiry.create({
      data: {
        userId: opts?.userId ?? null,
        name: input.name,
        email: normalizedEmail,
        phone: input.phone ? input.phone : null,
        inquiryType: input.inquiryType,
        budgetTier: input.budgetTier ? input.budgetTier : null,
        message: input.message,
        metadata: input.metadata ?? {},
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    const contactEmail = input.email?.trim().toLowerCase() || null;

    const alertPayload = {
      inquiryId: inquiry.id,
      name: input.name,
      contactEmail,
      email: normalizedEmail,
      phone: input.phone?.trim() || null,
      inquiryType: input.inquiryType,
      budgetTier: input.budgetTier ?? null,
      message: input.message,
      metadata: input.metadata ?? {},
    };

    const outboxJob = await tx.outboxJob.create({
      data: {
        jobType: "SEND_INQUIRY_ALERT",
        payload: alertPayload,
      },
      select: { id: true },
    });

    const realReplyTo = resolveInquiryReplyTo(contactEmail);
    const confirmationJob = realReplyTo
      ? await tx.outboxJob.create({
          data: {
            jobType: "SEND_INQUIRY_CONFIRMATION",
            payload: alertPayload,
          },
          select: { id: true },
        })
      : null;

    return {
      inquiry,
      outboxJobId: outboxJob.id,
      confirmationJobId: confirmationJob?.id ?? null,
    };
  });

  await tryDispatchOutboxJobNow(created.outboxJobId);
  if (created.confirmationJobId) {
    await tryDispatchOutboxJobNow(created.confirmationJobId);
  }

  return {
    inquiryId: created.inquiry.id,
    createdAt: created.inquiry.createdAt.toISOString(),
  };
}

/**
 * Submits a job application for a PUBLISHED job posting, enforcing duplicate email protection.
 */
export async function submitJobApplication(
  jobSlug: string,
  input: CreateJobApplicationInput,
) {
  if (input.website && input.website.trim().length > 0) {
    return { applicationId: "accepted" };
  }

  const job = await prisma.jobPosting.findFirst({
    where: { slug: jobSlug, status: PublishStatus.PUBLISHED },
    select: { id: true, title: true },
  });

  if (!job) {
    throw new NotFoundError("This role is no longer accepting applications.");
  }

  try {
    const application = await prisma.$transaction(async (tx) => {
      const record = await tx.jobApplication.create({
        data: {
          jobId: job.id,
          applicantName: input.applicantName,
          applicantEmail: input.applicantEmail,
          portfolioUrl: input.portfolioUrl,
          message: input.message ? input.message : null,
        },
        select: { id: true },
      });

      const outboxJob = await tx.outboxJob.create({
        data: {
          jobType: "SEND_JOB_APPLICATION_ALERT",
          payload: {
            applicationId: record.id,
            jobTitle: job.title,
            applicantName: input.applicantName,
            applicantEmail: input.applicantEmail,
            portfolioUrl: input.portfolioUrl ?? null,
            message: input.message ?? null,
          },
        },
        select: { id: true },
      });

      return { record, outboxJobId: outboxJob.id };
    });

    await tryDispatchOutboxJobNow(application.outboxJobId);

    return { applicationId: application.record.id };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ConflictError("You have already applied for this role.");
    }
    throw err;
  }
}
