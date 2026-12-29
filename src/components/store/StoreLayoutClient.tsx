"use client";

import type { AccountMenuUser } from "@/components/account/AccountMenu";
import { StoreCartProvider } from "@/components/store/StoreCartProvider";
import { StoreHeader } from "@/components/store/StoreShell";

export function StoreLayoutClient({
  children,
  footer,
  user,
  promoCoupon,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
  user: AccountMenuUser | null;
  promoCoupon: { code: string; description: string } | null;
}) {
  return (
    <StoreCartProvider>
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <StoreHeader user={user} promoCoupon={promoCoupon} />
        <main className="flex-1">{children}</main>
        {footer}
      </div>
    </StoreCartProvider>
  );
}