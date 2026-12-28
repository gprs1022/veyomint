import type { Metadata } from "next";
import {
  type CreatorRoleFilter,
  CREATOR_ROLE_FILTERS,
  listApprovedMarketplaceCreators,
} from "@/modules/store/creators-marketplace";
import { CreatorsMarketplaceClient } from "@/components/store/CreatorsMarketplaceClient";

export const metadata: Metadata = {
  title: "Verified Creators",
  description:
    "Filter and hire verified voice artists, script writers, and creative collaborators through Veyomint Creative Store.",
};

export const dynamic = "force-dynamic";

function parseRole(raw?: string): CreatorRoleFilter {
  const allowed = new Set(CREATOR_ROLE_FILTERS.map((r) => r.id));
  if (raw && allowed.has(raw as CreatorRoleFilter)) return raw as CreatorRoleFilter;
  return "all";
}

export default async function StoreCreatorsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const initialRole = parseRole(params.role);
  const creators = await listApprovedMarketplaceCreators();

  return <CreatorsMarketplaceClient creators={creators} initialRole={initialRole} />;
}