import { getCurrentSession } from "@/lib/auth/session";
import { buildAccountMenuUser } from "@/lib/auth/account-menu-user";
import { getHeaderNavProducts } from "@/modules/cms/cms.repo";
import { HeaderNav, type NavProductItem, type NavUser } from "@/components/layout/HeaderNav";

async function loadHeaderContext(): Promise<{
  user: NavUser | null;
  products: NavProductItem[];
}> {
  if (!process.env.DATABASE_URL) {
    return { user: null, products: [] };
  }

  try {
    const [session, products] = await Promise.all([getCurrentSession(), getHeaderNavProducts()]);

    const user: NavUser | null = session ? await buildAccountMenuUser(session) : null;

    return { user, products };
  } catch {
    return { user: null, products: [] };
  }
}

export async function SiteHeader() {
  const { user, products } = await loadHeaderContext();
  return <HeaderNav user={user} products={products} />;
}
