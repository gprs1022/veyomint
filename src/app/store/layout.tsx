import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth/session";
import { buildAccountMenuUser } from "@/lib/auth/account-menu-user";
import { getActivePromoBannerCoupon } from "@/modules/store/store.repo";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { StoreLayoutClient } from "@/components/store/StoreLayoutClient";

export const metadata: Metadata = {
  title: {
    default: "Veyomint Store — 2D/3D Rigs, PSD Backgrounds & Creator Assets",
    template: "%s | Veyomint Store",
  },
  description:
    "Download commercial-ready 2D character rigs, 4K PSD backgrounds, horror scenes, voice-over artists, and script writers from Veyomint Creative Store.",
};

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [promoCoupon, session] = await Promise.all([
    getActivePromoBannerCoupon(),
    getCurrentSession(),
  ]);
  const user = session ? await buildAccountMenuUser(session) : null;
  return (
    <StoreLayoutClient
      user={user}
      footer={<SiteFooter />}
      promoCoupon={
        promoCoupon
          ? { code: promoCoupon.code, description: promoCoupon.description }
          : null
      }
    >
      {children}
    </StoreLayoutClient>
  );
}
