"use client";

import React, { useState } from "react";
import { Check, Copy, ShieldCheck, ShieldX } from "lucide-react";

interface VerificationResult {
  valid: boolean;
  licenseCode: string;
  licenseeMasked: string;
  productTitle: string;
  productSku: string;
  formatLabel: string;
  orderNumber: string;
  purchasedAt: string;
  status: string;
}

export default function VerifyLicensePage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const res = await fetch("/api/store/verify-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "License key not found.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error while checking license.");
    } finally {
      setBusy(false);
    }
  }

  const disputeReply = result
    ? `This video uses licensed creative assets purchased legally from Veyomint Creative Store. License Code: ${result.licenseCode} | Product: ${result.productTitle} (${result.productSku}) | Order: ${result.orderNumber}. Verify publicly at https://store.veyomint.com/verify-license.`
    : "This video uses licensed creative assets purchased legally from Veyomint Creative Store. Verify my License Code at https://store.veyomint.com/verify-license.";

  async function copyDispute() {
    try {
      await navigator.clipboard.writeText(disputeReply);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 1800);
    } catch {
      // Ignore
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Verify Commercial License</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Enter a 16-character Veyomint Store license key (<code className="font-mono">XXXX-XXXX-XXXX-XXXX</code>) to confirm authentic ownership and commercial rights.
      </p>
      <p className="mt-1.5 text-xs text-[var(--text-muted)]">
        Where to find your key? Check your order confirmation email or open <strong>My Downloads</strong>. Need help?{" "}
        <a
          href="https://wa.me/918815828455"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[var(--accent-creative-ink)] hover:underline"
        >
          WhatsApp Store Support (+91 88158 28455)
        </a>
        .
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          id="license-code-input"
          name="licenseCode"
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX-XXXX-XXXX"
          aria-label="License code"
          className="flex-1 rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-4 py-2.5 font-[var(--font-jetbrains-mono)] text-sm uppercase tracking-wider"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-[var(--accent-creative)] px-6 py-2.5 text-sm font-semibold text-[var(--text-inverse)] disabled:opacity-50"
        >
          {busy ? "Checking..." : "Verify License"}
        </button>
      </form>

      {error && (
        <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm">
          <ShieldX className="h-5 w-5 text-red-500" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className={`mt-6 rounded-2xl border p-6 ${result.valid ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)]" : "border-red-500/40 bg-red-500/10"}`}>
          <div className="flex items-center gap-2 font-bold">
            {result.valid ? (
              <ShieldCheck className="h-5 w-5 text-[var(--accent-creative-ink)]" aria-hidden="true" />
            ) : (
              <ShieldX className="h-5 w-5 text-red-500" aria-hidden="true" />
            )}
            <span className={result.valid ? "text-[var(--accent-creative-ink)]" : "text-red-500"}>
              {result.valid ? "VALID COMMERCIAL LICENSE" : `LICENSE ${result.status}`}
            </span>
          </div>
          <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
            <div><dt className="text-[var(--text-muted)]">License Code</dt><dd className="font-mono font-bold">{result.licenseCode}</dd></div>
            <div><dt className="text-[var(--text-muted)]">Licensed To</dt><dd className="font-semibold">{result.licenseeMasked}</dd></div>
            <div><dt className="text-[var(--text-muted)]">Product</dt><dd className="font-semibold">{result.productTitle} ({result.productSku})</dd></div>
            <div><dt className="text-[var(--text-muted)]">Format</dt><dd>{result.formatLabel}</dd></div>
          </dl>
        </div>
      )}

      <section className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">YouTube Copyright Claim Dispute Guide</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs text-[var(--text-secondary)]">
          <li>Open YouTube Studio → Content → select the claimed video → click <strong>Dispute</strong>.</li>
          <li>Choose <strong>License: I have permission or a license to use this content</strong>.</li>
          <li>Paste your License Code and the verification reply below.</li>
          <li>Keep your order confirmation email &amp; license certificate ready if requested.</li>
        </ol>
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
          {disputeReply}
        </div>
        <button
          type="button"
          onClick={copyDispute}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-medium)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--bg-surface-hover)]"
        >
          {copiedReply ? <Check className="h-3.5 w-3.5 text-[var(--accent-creative-ink)]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copiedReply ? "Copied!" : "Copy Dispute Reply"}
        </button>
      </section>
    </div>
  );
}
