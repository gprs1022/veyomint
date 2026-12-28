/** Resend-ready From header for transactional mail. */
export function resolveEmailFrom(): string {
  return process.env.EMAIL_FROM ?? "Veyomint <noreply@veyomint.com>";
}

/** Resend sandbox `onboarding@resend.dev` only delivers to the API key owner. */
export function isResendSandboxFrom(from: string): boolean {
  return /@resend\.dev\b/i.test(from) || /\bonboarding@resend\./i.test(from);
}

export function assertProductionEmailFrom(from: string): void {
  if (process.env.NODE_ENV !== "production") return;
  if (isResendSandboxFrom(from)) {
    throw new Error(
      "EMAIL_FROM must use verified veyomint.com (e.g. Veyomint <noreply@veyomint.com>). " +
        "Resend sandbox addresses cannot send to ADMIN_ALERT_EMAILS or visitors.",
    );
  }
}