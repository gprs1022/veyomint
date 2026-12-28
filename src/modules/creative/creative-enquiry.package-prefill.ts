import type { YoutubePackageId } from "@/modules/creative/creative-pricing.data";
import { YOUTUBE_PACKAGES } from "@/modules/creative/creative-pricing.data";

export type PackagePrefill = {
  packageId: YoutubePackageId;
  name: string;
  priceLabel: string;
  contactService: string;
};

export function resolvePackageFromServiceSlug(service?: string): PackagePrefill | null {
  if (!service?.trim()) return null;
  const normalized = service.trim().toLowerCase();
  const pkg = YOUTUBE_PACKAGES.find((p) => p.contactService === normalized);
  if (!pkg) return null;
  return {
    packageId: pkg.id,
    name: pkg.name,
    priceLabel: pkg.priceLabel,
    contactService: pkg.contactService,
  };
}