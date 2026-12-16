import type { SeoEntityType } from "@/modules/seo/seo.schema";

export interface SeoHealthIssue {
  severity: "warning" | "error";
  path: string;
  label: string;
  code:
    | "TITLE_MISSING"
    | "TITLE_TOO_LONG"
    | "DESCRIPTION_SHORT"
    | "DESCRIPTION_LONG"
    | "DUPLICATE_TITLE"
    | "IMAGE_MISSING"
    | "NOINDEX_PUBLISHED"
    | "REDIRECT_LOOP";
  message: string;
}

export interface SeoAuditablePage {
  entityType: SeoEntityType | "location";
  path: string;
  label: string;
  isPublished: boolean;
  effectiveTitle: string;
  effectiveDescription: string;
  effectiveImageUrl: string | null;
  noIndex: boolean;
}

export function buildSeoHealthReport(
  pages: SeoAuditablePage[],
  redirects: Array<{ fromPath: string; toPath: string; isActive: boolean }>,
): SeoHealthIssue[] {
  const issues: SeoHealthIssue[] = [];
  const titleMap = new Map<string, string[]>();

  for (const page of pages) {
    if (!page.isPublished) continue;

    const title = page.effectiveTitle.trim();
    const desc = page.effectiveDescription.trim();

    if (!title) {
      issues.push({
        severity: "error",
        path: page.path,
        label: page.label,
        code: "TITLE_MISSING",
        message: "Published page has an empty SEO title.",
      });
    } else {
      if (title.length > 65) {
        issues.push({
          severity: "warning",
          path: page.path,
          label: page.label,
          code: "TITLE_TOO_LONG",
          message: `SEO title is ${title.length} chars (target <= 60 chars to avoid SERP truncation).`,
        });
      }
      const key = title.toLowerCase();
      titleMap.set(key, [...(titleMap.get(key) ?? []), page.path]);
    }

    if (desc.length < 70) {
      issues.push({
        severity: "warning",
        path: page.path,
        label: page.label,
        code: "DESCRIPTION_SHORT",
        message: `Meta description is short (${desc.length} chars; recommended 110-160 chars).`,
      });
    } else if (desc.length > 165) {
      issues.push({
        severity: "warning",
        path: page.path,
        label: page.label,
        code: "DESCRIPTION_LONG",
        message: `Meta description is ${desc.length} chars (may truncate beyond 160 chars).`,
      });
    }

    if (!page.effectiveImageUrl?.trim()) {
      issues.push({
        severity: "warning",
        path: page.path,
        label: page.label,
        code: "IMAGE_MISSING",
        message: "No custom OG/cover image set (falls back to default /og-image.png).",
      });
    }

    if (page.noIndex) {
      issues.push({
        severity: "warning",
        path: page.path,
        label: page.label,
        code: "NOINDEX_PUBLISHED",
        message: "Page is published but marked noIndex (excluded from Google Search & sitemap).",
      });
    }
  }

  for (const [titleKey, paths] of titleMap.entries()) {
    if (paths.length > 1) {
      issues.push({
        severity: "error",
        path: paths.join(", "),
        label: titleKey,
        code: "DUPLICATE_TITLE",
        message: `Duplicate SEO title detected across ${paths.length} URLs (${paths.join(", ")}).`,
      });
    }
  }

  for (const r of redirects) {
    if (!r.isActive) continue;
    if (r.fromPath === r.toPath) {
      issues.push({
        severity: "error",
        path: r.fromPath,
        label: r.fromPath,
        code: "REDIRECT_LOOP",
        message: `Redirect rule ${r.fromPath} -> ${r.toPath} creates a self-redirect loop.`,
      });
    }
  }

  return issues;
}
