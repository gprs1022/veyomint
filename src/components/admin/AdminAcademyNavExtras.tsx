"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

const LINK_CLASS =
  "inline-flex w-full items-center gap-2.5 rounded-lg border-l-2 border-transparent px-3 py-2.5 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]";

/** Academy admin sidebar links (client-only so Lucide icons stay off the server layout). */
export function AdminAcademyNavExtras() {
  return (
    <>
      <Link href="/academy" className={LINK_CLASS}>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        Academy catalog
      </Link>
      <Link href="/account" className={LINK_CLASS}>
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        My account
      </Link>
    </>
  );
}