"use client";

import { useState } from "react";
import { CreativeAnimationEnquiryForm } from "@/components/cms/CreativeAnimationEnquiryForm";
import { CreativeEnquiryShell } from "@/components/services/CreativeEnquiryShell";
import { resolvePackageFromServiceSlug } from "@/modules/creative/creative-enquiry.package-prefill";

export function CreativeEnquiryPanel({
  initialServiceSlug,
  sourcePath = "/services/creative",
  showHeading = true,
}: {
  initialServiceSlug?: string;
  sourcePath?: string;
  showHeading?: boolean;
}) {
  const [stepHint, setStepHint] = useState("Step 1 of 3 — What do you need?");
  const packagePrefill = resolvePackageFromServiceSlug(initialServiceSlug);

  return (
    <CreativeEnquiryShell id="contact" stepHint={stepHint} showHeading={showHeading}>
      <CreativeAnimationEnquiryForm
        sourcePath={sourcePath}
        initialServiceSlug={initialServiceSlug}
        packagePrefill={packagePrefill}
        onStepChange={(step) => {
          setStepHint(
            step === 1
              ? "Step 1 of 3 — What do you need?"
              : step === 2
                ? "Step 2 of 3 — Requirements, budget, and contact"
                : "Step 3 of 3 — Contact and review",
          );
        }}
      />
    </CreativeEnquiryShell>
  );
}