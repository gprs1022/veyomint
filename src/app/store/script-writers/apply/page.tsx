import type { Metadata } from "next";
import Link from "next/link";
import { CreatorApplicationForm } from "@/components/store/CreatorApplicationForm";

export const metadata: Metadata = {
  title: "Apply as a Script Writer",
  description: "Join the verified Veyomint Creative Store script writing roster for horror, folklore, and moral animation stories.",
};

export default function ApplyScriptWriterPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/store/script-writers" className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline">
        ← Back to Script Writers
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Apply as a Script Writer</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Submit your sample story script, genres, and rate per script. Approved writers are featured on Veyomint Creative Store with A4 script previews.
      </p>
      <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <CreatorApplicationForm roleType="script_writer" />
      </div>
    </div>
  );
}
