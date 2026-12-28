"use client";

import { useCallback, useState } from "react";
import { trackConversionEvent } from "@/lib/analytics";
import type { CreateInquiryInput } from "@/modules/cms/inquiries.schema";

type InquiryMetadata = NonNullable<CreateInquiryInput["metadata"]>;

export type InquirySubmitBody = Pick<
  CreateInquiryInput,
  "name" | "email" | "phone" | "inquiryType" | "budgetTier" | "message" | "website"
> & { metadata?: InquiryMetadata };

export function useSubmitInquiry(opts: {
  metadata?: InquiryMetadata;
  inquiryTypeForAnalytics: string;
  onSuccess?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  const submit = useCallback(
    async (body: InquirySubmitBody) => {
      setError(null);
      setSubmitting(true);
      try {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...body,
            metadata: body.metadata ?? opts.metadata,
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          setError(json?.error?.message ?? "Unable to submit your inquiry.");
          return false;
        }
        setReceiptId(json.data.inquiryId as string);
        trackConversionEvent("generate_lead", {
          inquiry_type: body.inquiryType || opts.inquiryTypeForAnalytics,
          studio: (body.metadata ?? opts.metadata)?.studio ?? "general",
        });
        opts.onSuccess?.();
        return true;
      } catch {
        setError("Network error while sending your inquiry. Please try again.");
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [opts],
  );

  const clearReceipt = useCallback(() => setReceiptId(null), []);

  return { submit, error, setError, submitting, receiptId, clearReceipt };
}