import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { getSuperAdminSeoWorkspaceData } from "@/modules/seo/seo.repo";
import { buildSeoHealthReport } from "@/modules/seo/seo.service";
import { SuperAdminSeoClient } from "@/components/academy/SuperAdminSeoClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SEO & Local Search Manager — Super Admin",
  robots: NOINDEX_ROBOTS,
};

export default async function SuperAdminSeoPage() {
  await requireSuperAdmin();
  const workspace = await getSuperAdminSeoWorkspaceData();

  const healthIssues = buildSeoHealthReport(
    [
      ...workspace.entities.map((e) => ({
        entityType: e.entityType,
        path: e.path,
        label: e.label,
        isPublished: e.isPublished,
        effectiveTitle: e.seoTitle ?? e.fallbackTitle,
        effectiveDescription: e.metaDescription ?? e.fallbackDescription,
        effectiveImageUrl: e.ogImageUrl ?? e.imageUrl,
        noIndex: e.noIndex,
      })),
      ...workspace.locations.map((l) => ({
        entityType: "location" as const,
        path: `/locations/${l.slug}`,
        label: l.city,
        isPublished: l.isPublished,
        effectiveTitle: l.seoTitle,
        effectiveDescription: l.metaDescription,
        effectiveImageUrl: l.ogImageUrl,
        noIndex: l.noIndex,
      })),
    ],
    workspace.redirects,
  );

  return (
    <SuperAdminSeoClient
      initialData={{
        ...workspace,
        healthIssues,
      }}
    />
  );
}
