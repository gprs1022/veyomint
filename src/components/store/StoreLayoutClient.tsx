"use client";

import type { AccountMenuUser } from "@/components/account/AccountMenu";
import { StoreCartProvider } from "@/components/store/StoreCartProvider";
import { StoreFooter, StoreHeader } from "@/components/store/StoreShell";

export function StoreLayoutClient({
  children,
  user,
  promoCoupon,
}: {
  children: React.ReactNode;
  user: AccountMenuUser | null;
  promoCoupon: { code: string; description: string } | null;
}) {
  return (
    <StoreCartProvider>
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <StoreHeader user={user} promoCoupon={promoCoupon} />
        <main className="flex-1">{children}</main>
        <StoreFooter />
      </div>
    </StoreCartProvider>
  );
}