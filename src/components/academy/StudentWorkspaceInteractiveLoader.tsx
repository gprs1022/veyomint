"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { StudentWorkspaceInteractive } from "@/components/academy/StudentWorkspaceInteractive";

const StudentWorkspaceInteractiveClient = dynamic(
  () =>
    import("@/components/academy/StudentWorkspaceInteractive").then(
      (mod) => mod.StudentWorkspaceInteractive,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mt-10 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-sm text-[var(--text-muted)]">
        Loading curriculum and activities…
      </div>
    ),
  },
);

export type StudentWorkspaceInteractiveLoaderProps = ComponentProps<typeof StudentWorkspaceInteractive>;

/** Client boundary for `ssr: false` dynamic import (App Router server pages cannot use it directly). */
export function StudentWorkspaceInteractiveLoader(props: StudentWorkspaceInteractiveLoaderProps) {
  return <StudentWorkspaceInteractiveClient {...props} />;
}