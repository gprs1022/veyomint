"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { isAnalyticsAllowedForPath } from "@/lib/analytics";

const CONSENT_STORAGE_KEY = "veyomint_analytics_consent";

interface AnalyticsScriptsProps {
  gtmId?: string;
  gaId?: string;
}

export function AnalyticsScripts({ gtmId, gaId }: AnalyticsScriptsProps) {
  const pathname = usePathname() ?? "/";
  const [consent, setConsent] = useState<"granted" | "denied" | "unknown">("unknown");

  const activeGtm = gtmId?.trim() || "";
  // Single analytics pipeline rule: prefer GTM if both are set; never load both concurrently.
  const activeGa = !activeGtm && gaId?.trim() ? gaId.trim() : "";
  const isConfigured = Boolean(activeGtm || activeGa);
  const pathAllowed = isAnalyticsAllowedForPath(pathname);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (saved === "granted" || saved === "denied") {
        setConsent(saved);
      } else {
        setConsent("unknown");
      }
    } catch {
      setConsent("denied");
    }
  }, []);

  if (!isConfigured || !pathAllowed) {
    return null;
  }

  function handleConsent(choice: "granted" | "denied") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // ignore storage quota errors
    }
    setConsent(choice);
  }

  return (
    <>
      {consent === "granted" && activeGtm && (
        <Script
          id="veyomint-gtm-loader"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${activeGtm}');`,
          }}
        />
      )}

      {consent === "granted" && activeGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${activeGa}`}
            strategy="afterInteractive"
          />
          <Script
            id="veyomint-ga4-loader"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${activeGa}', { anonymize_ip: true });`,
            }}
          />
        </>
      )}

      {consent === "unknown" && (
        <aside
          aria-label="Analytics consent notice"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-elevated)] p-4 text-xs shadow-xl"
        >
          <p className="font-semibold text-[var(--text-primary)]">
            Privacy &amp; Analytics Preferences
          </p>
          <p className="mt-1 text-[var(--text-secondary)]">
            We use anonymous analytics to measure page performance and improve Veyomint. No personal inquiry or checkout data is shared.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="rounded-lg bg-[var(--accent-tech)] px-3 py-1.5 font-semibold text-[var(--text-inverse)]"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--text-secondary)]"
            >
              Decline
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
