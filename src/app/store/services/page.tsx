import Link from "next/link";

const RATE_TIERS = [
  { name: "2D Scene Staging", price: "Starting ₹1,500 / min", note: "Character placement & lip-sync staging only (assets provided)." },
  { name: "Full 2D Character Animation", price: "Starting ₹3,500 / min", note: "Custom character acting, camera moves & 24 FPS export." },
  { name: "Custom Backgrounds (4K PSD)", price: "Starting ₹699 / scene", note: "Layered Adobe Photoshop scene ready for parallax & camera zoom." },
  { name: "Horror / Story Thumbnails", price: "Starting ₹499 / design", note: "High-CTR thumbnail composition tuned for Hindi YouTube channels." },
  { name: "Voice-Over Production", price: "Starting ₹199 / min", note: "Clean studio narration in Hindi or regional dialects." },
  { name: "Story Script Writing", price: "Starting ₹1,499 / script", note: "Hook-first narrative script with scene beats & dialogue cues." },
];

export default function StoreServicesRateCardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Creative Production Rate Card</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
        Transparent starting rates for creators and studios. Final pricing depends on cast count, runtime, and turnaround.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {RATE_TIERS.map((tier) => (
          <div key={tier.name} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-bold">{tier.name}</h2>
            <p className="mt-2 font-[var(--font-jetbrains-mono)] text-base font-bold text-[var(--accent-creative-ink)]">
              {tier.price}
            </p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">{tier.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/contact?studio=creative&service=2d-animation"
          className="rounded-lg bg-[var(--accent-creative)] px-5 py-3 text-sm font-semibold text-[var(--text-inverse)]"
        >
          Request Custom Quote
        </Link>
        <Link
          href="/store/shop"
          className="rounded-lg border border-[var(--border-medium)] px-5 py-3 text-sm font-semibold hover:bg-[var(--bg-surface-hover)]"
        >
          Browse Ready-Made Assets
        </Link>
      </div>
    </div>
  );
}
