import { StoreCheckoutClient } from "@/components/store/StoreCheckoutClient";

export default function StoreCheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 text-xs font-semibold">
        <span className="text-[var(--text-muted)]">1. Cart →</span>
        <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-[var(--accent-creative-ink)]">2. Checkout</span>
        <span className="text-[var(--text-muted)]">→ 3. Download</span>
      </div>
      <h1 className="text-3xl font-bold">Secure Digital Checkout</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Pay once with Razorpay to unlock instant downloads and your commercial license key.
      </p>
      <div className="mt-8">
        <StoreCheckoutClient />
      </div>
    </div>
  );
}
