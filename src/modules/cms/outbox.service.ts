import { OutboxStatus, Prisma } from "@prisma/client";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { constantTimeStringEqual } from "@/lib/crypto";
import { logger } from "@/lib/logger";
import { parseAdminAlertEmails, resolveInquiryReplyTo } from "@/lib/admin-alert-emails";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { assertProductionEmailFrom, resolveEmailFrom } from "@/lib/email-from";
import {
  buildEmailVerificationEmailHtml,
  buildEnrollmentEmailHtml,
  buildInquiryAlertEmailHtml,
  buildInquiryAlertEmailText,
  buildInquiryConfirmationEmailHtml,
  buildInquiryConfirmationEmailText,
  buildJobApplicationAlertEmailHtml,
  buildJobApplicationAlertEmailText,
  buildPasswordResetEmailHtml,
  buildRoleApplicationAlertEmailHtml,
  buildRoleApplicationAlertEmailText,
} from "@/modules/cms/outbox-email-bodies";
import { sanitizeCallbackUrl } from "@/modules/auth/auth.schema";

const BATCH_LIMIT = 25;

export function verifyCronBearerHeader(
  authHeader: string | null,
  expectedSecret: string | undefined,
): boolean {
  if (!expectedSecret || !authHeader) {
    return false;
  }
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) {
    return false;
  }
  const token = authHeader.slice(prefix.length).trim();
  return constantTimeStringEqual(token, expectedSecret);
}

export function calculateBackoffSeconds(attemptNumber: number): number {
  const clamped = Math.min(Math.max(1, attemptNumber), 6);
  return Math.pow(2, clamped) * 15; // 30s, 60s, 120s, 240s, 480s, 960s
}

function buildVerificationUrl(appUrl: string, verifyToken: string, rawCallbackUrl: unknown): string {
  const safeCallback =
    typeof rawCallbackUrl === "string" && rawCallbackUrl.trim()
      ? sanitizeCallbackUrl(rawCallbackUrl, "")
      : "";
  const base = `${appUrl}/verify-email?token=${encodeURIComponent(verifyToken)}`;
  return safeCallback ? `${base}&callbackUrl=${encodeURIComponent(safeCallback)}` : base;
}

async function sendResendEmail(
  resend: Resend,
  email: {
    from: string;
    to: string | string[];
    replyTo?: string;
    subject: string;
    text: string;
    html?: string;
  },
): Promise<void> {
  const result = await resend.emails.send(email);
  if (result.error) {
    throw new Error(`Resend API error (${result.error.name}): ${result.error.message}`);
  }
}

async function dispatchOutboxJob(jobType: string, payload: Prisma.JsonValue): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = resolveEmailFrom();
  assertProductionEmailFrom(from);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://veyomint.com";
  const adminAlertRecipients = parseAdminAlertEmails();
  const replyTo = process.env.EMAIL_REPLY_TO ?? VEYOMINT_CONTACT_EMAIL;

  const data = (typeof payload === "object" && payload !== null ? payload : {}) as Record<
    string,
    unknown
  >;

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(`RESEND_API_KEY is missing in production; cannot dispatch ${jobType}`);
    }
    if (process.env.NODE_ENV === "development" && jobType === "SEND_EMAIL_VERIFICATION") {
      const verifyToken = String(data.verifyToken ?? "");
      if (verifyToken) {
        logger.info(
          {
            jobType,
            email: data.email,
            verifyUrl: buildVerificationUrl(appUrl, verifyToken, data.callbackUrl),
          },
          "RESEND_API_KEY not set; verification email logged in development mode",
        );
        return;
      }
    }
    if (process.env.NODE_ENV === "development" && jobType === "SEND_PASSWORD_RESET") {
      const resetToken = String(data.resetToken ?? "");
      if (resetToken) {
        const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
        logger.info(
          { jobType, email: data.email, resetUrl },
          "RESEND_API_KEY not set; password reset link logged in development mode",
        );
        return;
      }
    }
    logger.info({ jobType }, "RESEND_API_KEY not set; outbox job acknowledged in log-only mode");
    return;
  }

  const resend = new Resend(apiKey);

  switch (jobType) {
    case "SEND_INQUIRY_ALERT": {
      await sendResendEmail(resend, {
        from,
        to: adminAlertRecipients,
        replyTo: resolveInquiryReplyTo(data.contactEmail ?? data.email),
        subject: `[Veyomint Lead] ${String(data.inquiryType ?? "Inquiry")} from ${String(data.name ?? "Visitor")}`,
        text: buildInquiryAlertEmailText(data, appUrl),
        html: buildInquiryAlertEmailHtml(data, appUrl),
      });
      break;
    }
    case "SEND_INQUIRY_CONFIRMATION": {
      const to = resolveInquiryReplyTo(data.contactEmail ?? data.email);
      if (!to) return;
      await sendResendEmail(resend, {
        from,
        to,
        replyTo,
        subject: `We received your Veyomint enquiry — ${String(data.inquiryType ?? "Inquiry")}`,
        text: buildInquiryConfirmationEmailText(data, appUrl),
        html: buildInquiryConfirmationEmailHtml(data, appUrl),
      });
      break;
    }
    case "SEND_JOB_APPLICATION_ALERT": {
      await sendResendEmail(resend, {
        from,
        to: adminAlertRecipients,
        replyTo:
          typeof data.applicantEmail === "string" && data.applicantEmail.trim()
            ? data.applicantEmail.trim()
            : undefined,
        subject: `[Veyomint Careers] Application for ${String(data.jobTitle ?? "Role")}`,
        text: buildJobApplicationAlertEmailText(data, appUrl),
        html: buildJobApplicationAlertEmailHtml(data, appUrl),
      });
      break;
    }
    case "SEND_ROLE_APPLICATION_ALERT": {
      await sendResendEmail(resend, {
        from,
        to: adminAlertRecipients,
        replyTo:
          typeof data.applicantEmail === "string" && data.applicantEmail.trim()
            ? data.applicantEmail.trim()
            : undefined,
        subject: `[Veyomint Role] ${String(data.capability ?? "Capability")} application`,
        text: buildRoleApplicationAlertEmailText(data, appUrl),
        html: buildRoleApplicationAlertEmailHtml(data, appUrl),
      });
      break;
    }
    case "SEND_PASSWORD_RESET": {
      const to = String(data.email ?? "");
      const token = String(data.resetToken ?? "");
      if (!to || !token) return;
      const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;
      await sendResendEmail(resend, {
        from,
        to,
        replyTo,
        subject: "Reset your Veyomint password",
        text: `Use this single-use link (valid for 1 hour) to reset your password:\n${resetUrl}`,
        html: buildPasswordResetEmailHtml({ resetUrl, appUrl }),
      });
      break;
    }
    case "SEND_EMAIL_VERIFICATION": {
      const to = String(data.email ?? "");
      const verifyToken = String(data.verifyToken ?? "");
      if (!to || !verifyToken) return;
      const verifyUrl = buildVerificationUrl(appUrl, verifyToken, data.callbackUrl);
      const recipientName = String(data.name ?? "Student");
      await sendResendEmail(resend, {
        from,
        to,
        replyTo,
        subject: "Verify your Veyomint email address",
        text: `Hi ${recipientName},\n\nVerify your email address (valid for 24 hours) to activate your Veyomint account and sign in:\n${verifyUrl}\n\nIf you did not create this account, you can ignore this email.`,
        html: buildEmailVerificationEmailHtml({ name: recipientName, verifyUrl, appUrl }),
      });
      break;
    }
    case "SEND_ENROLLMENT_EMAIL": {
      const to = String(data.email ?? "");
      if (!to) return;
      const courseTitle = String(data.courseTitle ?? "Veyomint Academy");
      const receiptNumber = String(data.receiptNumber ?? "");
      const dashboardUrl = `${appUrl}/academy/dashboard`;
      await sendResendEmail(resend, {
        from,
        to,
        replyTo,
        subject: `Enrollment Confirmed: ${courseTitle}`,
        text: `Receipt: ${receiptNumber}\nYour WhatsApp Community, Telegram Community, and Regular Class schedule are now unlocked at ${dashboardUrl}`,
        html: buildEnrollmentEmailHtml({ courseTitle, receiptNumber, dashboardUrl, appUrl }),
      });
      break;
    }
    default: {
      logger.warn({ jobType }, "Unknown outbox job type skipped");
    }
  }
}

interface ClaimedOutboxRow {
  id: string;
  job_type: string;
  payload: Prisma.JsonValue;
  attempts: number;
  max_attempts: number;
}

async function executeClaimedOutboxJob(
  job: ClaimedOutboxRow,
): Promise<"succeeded" | "retried" | "dead"> {
  try {
    await dispatchOutboxJob(job.job_type, job.payload);
    await prisma.outboxJob.update({
      where: { id: job.id },
      data: {
        status: OutboxStatus.DONE,
        processedAt: new Date(),
        lastError: null,
      },
    });
    return "succeeded";
  } catch (err) {
    const message = err instanceof Error ? err.message.slice(0, 500) : "Unknown dispatch error";
    const exhausted = job.attempts >= job.max_attempts;

    if (exhausted) {
      await prisma.outboxJob.update({
        where: { id: job.id },
        data: {
          status: OutboxStatus.DEAD,
          lastError: message,
        },
      });
      logger.error({ err, jobId: job.id, jobType: job.job_type }, "Outbox job failed permanently");
      return "dead";
    }

    const nextRunAt = new Date(
      Date.now() + calculateBackoffSeconds(job.attempts) * 1000,
    );
    await prisma.outboxJob.update({
      where: { id: job.id },
      data: {
        status: OutboxStatus.PENDING,
        nextRunAt,
        lastError: message,
      },
    });
    logger.error({ err, jobId: job.id, jobType: job.job_type }, "Outbox job scheduled for retry");
    return "retried";
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function claimPendingOutboxJob(jobId: string): Promise<ClaimedOutboxRow | null> {
  const rows = await prisma.$transaction(async (tx) => {
    return tx.$queryRaw<ClaimedOutboxRow[]>`
        UPDATE outbox_jobs
        SET status = 'PROCESSING'::outbox_status,
            attempts = attempts + 1
        WHERE id = ${jobId}::uuid
          AND status = 'PENDING'::outbox_status
          AND next_run_at <= NOW()
        RETURNING id, job_type, payload, attempts, max_attempts
      `;
  });
  return rows[0] ?? null;
}

/**
 * Best-effort immediate dispatch for newly created auth/notification outbox jobs.
 * Never throws so database transactions remain decoupled from transient email outages.
 */
export async function tryDispatchOutboxJobNow(jobId: string): Promise<void> {
  const inlineRounds = 3;
  try {
    for (let round = 0; round < inlineRounds; round += 1) {
      if (round > 0) {
        await prisma.outboxJob.updateMany({
          where: { id: jobId, status: OutboxStatus.PENDING },
          data: { nextRunAt: new Date() },
        });
        await delay(1000);
      }

      const claimed = await claimPendingOutboxJob(jobId);
      if (!claimed) {
        const row = await prisma.outboxJob.findUnique({
          where: { id: jobId },
          select: { status: true },
        });
        if (row?.status === OutboxStatus.DONE || row?.status === OutboxStatus.DEAD) {
          return;
        }
        continue;
      }

      const outcome = await executeClaimedOutboxJob(claimed);
      if (outcome === "succeeded" || outcome === "dead") {
        return;
      }
    }
  } catch (err) {
    logger.error({ err, jobId }, "Unable to trigger immediate outbox dispatch");
  }
}

/**
 * Claims due PENDING outbox jobs with `FOR UPDATE SKIP LOCKED` and dispatches them safely.
 */
export async function processOutboxBatch(): Promise<{
  claimed: number;
  succeeded: number;
  retried: number;
  dead: number;
}> {
  const claimedJobs = await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<ClaimedOutboxRow[]>`
      WITH due AS (
        SELECT id
        FROM outbox_jobs
        WHERE status = 'PENDING'::outbox_status
          AND next_run_at <= NOW()
        ORDER BY next_run_at ASC
        LIMIT ${BATCH_LIMIT}
        FOR UPDATE SKIP LOCKED
      )
      UPDATE outbox_jobs AS j
      SET status = 'PROCESSING'::outbox_status,
          attempts = j.attempts + 1
      FROM due
      WHERE j.id = due.id
      RETURNING j.id, j.job_type, j.payload, j.attempts, j.max_attempts
    `;
    return rows;
  });

  let succeeded = 0;
  let retried = 0;
  let dead = 0;

  for (const job of claimedJobs) {
    const outcome = await executeClaimedOutboxJob(job);
    if (outcome === "succeeded") succeeded += 1;
    else if (outcome === "retried") retried += 1;
    else dead += 1;
  }

  return {
    claimed: claimedJobs.length,
    succeeded,
    retried,
    dead,
  };
}
