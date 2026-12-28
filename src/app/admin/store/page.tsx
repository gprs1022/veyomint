import type { Metadata } from "next";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { getAdminStoreWorkspaceData } from "@/modules/store/store.repo";
import { AdminStoreClient } from "@/components/store/AdminStoreClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Creative Store Manager | Veyomint Admin" },
  robots: NOINDEX_ROBOTS,
};

export default async function AdminStorePage() {
  await requireSuperAdmin();
  const data = await getAdminStoreWorkspaceData();
  return <AdminStoreClient initialData={data} />;
}
