import { CreativeCharacterVault, type CharacterSheetItem } from "@/components/cms/CreativeCharacterVault";

export function CreativeCharacterShowcase({ items }: { items: CharacterSheetItem[] }) {
  if (items.length === 0) return null;

  const showcase = items.slice(0, 4);

  return (
    <section
      id="character-vault"
      className="scroll-mt-24 border-b border-[var(--border-subtle)] py-14 sm:py-20"
      aria-labelledby="creative-vault-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <h2
            id="creative-vault-heading"
            className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-3xl"
          >
            Character design showcase
          </h2>
          <p className="mt-4 text-sm text-[var(--text-secondary)] sm:text-base">
            Turnarounds, expressions, and rigging references from the studio vault.
          </p>
        </header>
        <CreativeCharacterVault items={showcase} />
      </div>
    </section>
  );
}