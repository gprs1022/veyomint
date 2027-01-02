"use client";

import { usePathname } from "next/navigation";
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
  const pathname = usePathname() ?? "";
  const isAccountWorkspace = pathname === "/store/account" || pathname.startsWith("/store/account/");

  return (
    <StoreCartProvider>
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {isAccountWorkspace ? null : <StoreHeader user={user} promoCoupon={promoCoupon} />}
        {isAccountWorkspace ? (
          <div className="flex-1">{children}</div>
        ) : (
          <main className="flex-1">{children}</main>
        )}
        {isAccountWorkspace ? null : footer}
      </div>
    </StoreCartProvider>
  );
}