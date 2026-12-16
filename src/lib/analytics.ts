export type AnalyticsEventName =
  | "generate_lead"
  | "service_inquiry"
  | "contact_whatsapp_click"
  | "academy_enroll_start"
  | "academy_enroll_complete";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

const EXCLUDED_PREFIXES = ["/admin", "/super-admin", "/academy-admin", "/academy/dashboard"];

export function isAnalyticsAllowedForPath(pathname: string): boolean {
  return !EXCLUDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Emits non-PII conversion events to either GTM dataLayer or gtag if loaded.
 */
export function trackConversionEvent(
  event: AnalyticsEventName,
  params?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined") return;
  if (!isAnalyticsAllowedForPath(window.location.pathname)) return;

  try {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event,
        ...params,
      });
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", event, params ?? {});
    }
  } catch {
    // Analytics errors must never impact user actions
  }
}
