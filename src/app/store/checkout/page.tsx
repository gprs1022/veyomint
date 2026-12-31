import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth/session";
import { NOINDEX_ROBOTS } from "@/lib/seo/metadata";
import { LoginForm, RegisterForm } from "@/components/auth/AuthForms";
import { StoreCheckoutClient } from "@/components/store/StoreCheckoutClient";
import { getRazorpayKeyMode, isRazorpayConfigured } from "@/modules/billing/payment-provider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: NOINDEX_ROBOTS,
};

export default async function StoreCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  const query = await searchParams;
  const session = process.env.DATABASE_URL ? await getCurrentSession() : null;
  const callbackUrl = "/store/checkout";
  const authMode = query.auth === "login" ? "login" : "register";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 text-xs font-semibold">
        <span className="text-[var(--text-muted)]">1. Cart →</span>
        <span className="rounded-full bg-[var(--accent-creative-bg)] px-3 py-1 text-[var(--accent-creative-ink)]">
          2. Checkout
        </span>
        <span className="text-[var(--text-muted)]">→ 3. Download</span>
      </div>
      <h1 className="text-3xl font-bold">Secure Digital Checkout</h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        {session
          ? "Pay once with Razorpay to unlock instant downloads and your commercial license key."
          : "Sign in or create a free Veyomint account to complete your purchase and keep your downloads & license keys safe."}
      </p>

      <div className="mt-8">
        {!session ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4 text-sm">
              <Link
                href="/store/checkout?auth=register"
                className={`rounded-lg px-4 py-2 font-medium ${
                  authMode === "register"
                    ? "bg-[var(--accent-creative-bg)] text-[var(--accent-creative-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                1. Create Account
              </Link>
              <Link
                href="/store/checkout?auth=login"
                className={`rounded-lg px-4 py-2 font-medium ${
                  authMode === "login"
                    ? "bg-[var(--accent-tech-bg)] text-[var(--accent-tech-ink)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Already have an account? Sign In
              </Link>
            </div>
            {authMode === "login" ? (
              <LoginForm callbackUrl={callbackUrl} />
            ) : (
              <RegisterForm callbackUrl={callbackUrl} />
            )}
            <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
              Your cart items stay saved while you sign in or verify your email.
            </p>
          </div>
        ) : (
          <StoreCheckoutClient
            initialUser={{
              name: session.user.name,
              email: session.user.email,
            }}
            paymentMode={getRazorpayKeyMode()}
            gatewayConfigured={isRazorpayConfigured()}
          />
        )}
      </div>
    </div>
  );
}
