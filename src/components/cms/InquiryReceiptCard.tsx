"use client";

import { CheckCircle2 } from "lucide-react";

export function InquiryReceiptCard({
  receiptId,
  title = "Inquiry received",
  description = "Thank you for reaching out to Veyomint. We respond within 24–48 business hours.",
  onSendAnother,
  sendAnotherLabel = "Send another message",
}: {
  receiptId: string;
  title?: string;
  description?: string;
  onSendAnother?: () => void;
  sendAnotherLabel?: string;
}) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6"
    >
      <div className="flex items-center gap-2.5 text-[var(--accent-creative-ink)]">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{description}</p>
      <p className="mt-3 font-[var(--font-jetbrains-mono)] text-xs text-[var(--text-muted)]">
        Reference ID: {receiptId}
      </p>
      {onSendAnother ? (
        <button
          type="button"
          onClick={onSendAnother}
          className="mt-5 rounded-lg border border-[var(--border-medium)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-white/5"
        >
          {sendAnotherLabel}
        </button>
      ) : null}
    </div>
  );
}