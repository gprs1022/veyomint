"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { X, ZoomIn } from "lucide-react";

export interface CharacterSheetItem {
  name: string;
  category: string;
  imageUrl: string;
  notes?: string;
}

export function CreativeCharacterVault({
  items,
}: {
  items: CharacterSheetItem[];
}) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category).filter(Boolean)));
    return ["All", ...unique];
  }, [items]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<CharacterSheetItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelected(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const visibleItems = useMemo(() => {
    if (activeCategory === "All") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  if (items.length === 0) return null;

  return (
    <div>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Character design categories">
        {categories.map((cat) => {
          const active = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[var(--border-creative)] bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visibleItems.map((sheet) => (
          <button
            key={`${sheet.category}-${sheet.name}`}
            type="button"
            onClick={() => setSelected(sheet)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left transition hover:border-[var(--border-creative)] hover:bg-[var(--bg-surface-hover)]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-canvas)]">
              <Image
                src={sheet.imageUrl}
                alt={sheet.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-contain p-2 transition duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-[10px] font-medium text-white opacity-90 transition group-hover:opacity-100">
                <ZoomIn className="h-3 w-3" aria-hidden="true" />
                Inspect
              </span>
            </div>
            <div className="p-4">
              <span className="inline-block rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-creative-ink)]">
                {sheet.category}
              </span>
              <h3 className="mt-2 text-sm font-bold text-[var(--text-primary)]">{sheet.name}</h3>
              {sheet.notes && (
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{sheet.notes}</p>
              )}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[var(--accent-creative-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-creative-ink)]">
                  {selected.category}
                </span>
                <h3 className="mt-1.5 text-xl font-bold text-[var(--text-primary)]">{selected.name}</h3>
                {selected.notes && (
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">{selected.notes}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close character sheet preview"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[var(--border-medium)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
              <Image
                src={selected.imageUrl}
                alt={selected.name}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain p-3"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
