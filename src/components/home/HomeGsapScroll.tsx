"use client";

import dynamic from "next/dynamic";

const GsapScrollOrchestrator = dynamic(
  () =>
    import("@/components/motion/GsapScrollOrchestrator").then((m) => m.GsapScrollOrchestrator),
  { ssr: false },
);

export function HomeGsapScroll() {
  return <GsapScrollOrchestrator />;
}