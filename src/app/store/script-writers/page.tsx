import Link from "next/link";
import { FileText } from "lucide-react";
import { listActiveScriptWriters } from "@/modules/store/store.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

export const dynamic = "force-dynamic";

export default async function ScriptWritersPage() {
  const writers = await listActiveScriptWriters();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Script Writers Marketplace</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Retention-structured scripts for horror suspense, Indian folklore, moral drama, and YouTube stories.
          </p>
        </div>
        <Link
          href="/store/script-writers/apply"
          className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
        >
          Apply as Script Writer
        </Link>
      </div>

      {writers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-[var(--accent-creative-ink)]" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">Verified Writers Onboarding</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[var(--text-muted)]">
            We only publish verified script writers with original A4 sample pages. Apply below to join our roster.
          </p>
          <Link
            href="/store/script-writers/apply"
            className="mt-5 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Submit Script Writer Application
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {writers.map((writer) => (
            <article key={writer.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-creative-ink)]">
                    {writer.category}
                  </span>
                  <h2 className="mt-2 text-lg font-bold">{writer.name}</h2>
                </div>
                <div className="text-right">
                  <p className="font-[var(--font-jetbrains-mono)] text-sm font-bold text-[var(--accent-tech-ink)]">
                    {formatMinorCurrency(writer.ratePerScriptMinor, "INR")}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">{writer.wordCountLabel}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-[var(--text-secondary)]">{writer.summary}</p>
              <a
                href={`https://wa.me/918815828455?text=${encodeURIComponent(`Hi Veyomint Creator Studio, I want to commission a script with ${writer.name} (${writer.category}).`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
              >
                Request Script Sample
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
