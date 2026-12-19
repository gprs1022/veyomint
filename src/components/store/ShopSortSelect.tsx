"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function ShopSortSelect({ value }: { value: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <select
      aria-label="Sort assets"
      name="sort"
      value={value}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", e.target.value);
        router.push(`/store/shop?${params.toString()}`);
      }}
      className="rounded-lg border border-[var(--border-medium)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
    >
      <option value="recommended">Recommended</option>
      <option value="latest">Latest</option>
      <option value="rating">Top Rated</option>
      <option value="price-asc">Price: Low → High</option>
      <option value="price-desc">Price: High → Low</option>
    </select>
  );
}
