import { StoreAssetCategory } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import { Clapperboard, Ghost, Layers, Music2, Package, Users } from "lucide-react";

export const STORE_CATEGORY_DISPLAY_ORDER: StoreAssetCategory[] = [
  StoreAssetCategory.CHARACTER_RIG,
  StoreAssetCategory.PSD_BACKGROUND,
  StoreAssetCategory.HORROR_BG,
  StoreAssetCategory.ANIMATION_ASSET,
  StoreAssetCategory.INTRO_SCENE,
  StoreAssetCategory.BUNDLE,
];

export const STORE_CATEGORY_META: Record<
  StoreAssetCategory,
  { hint: string; icon: LucideIcon }
> = {
  [StoreAssetCategory.CHARACTER_RIG]: {
    hint: "Rigs & expression sheets",
    icon: Users,
  },
  [StoreAssetCategory.PSD_BACKGROUND]: {
    hint: "Layered scene art",
    icon: Layers,
  },
  [StoreAssetCategory.HORROR_BG]: {
    hint: "Mood & story scenes",
    icon: Ghost,
  },
  [StoreAssetCategory.ANIMATION_ASSET]: {
    hint: "SFX & motion packs",
    icon: Music2,
  },
  [StoreAssetCategory.INTRO_SCENE]: {
    hint: "Openers & title cards",
    icon: Clapperboard,
  },
  [StoreAssetCategory.BUNDLE]: {
    hint: "Multi-asset packs",
    icon: Package,
  },
};

export function sortStoreCategoryRows<T extends { category: StoreAssetCategory }>(rows: T[]): T[] {
  const rank = new Map(STORE_CATEGORY_DISPLAY_ORDER.map((c, i) => [c, i]));
  return [...rows].sort(
    (a, b) => (rank.get(a.category) ?? 99) - (rank.get(b.category) ?? 99),
  );
}