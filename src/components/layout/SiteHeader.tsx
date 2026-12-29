import { getCurrentSession } from "@/lib/auth/session";
import { buildAccountMenuUser } from "@/lib/auth/account-menu-user";
import { HeaderNav, type NavUser } from "@/components/layout/HeaderNav";

async function loadHeaderContext(): Promise<{ user: NavUser | null }> {
  if (!process.env.DATABASE_URL) {
    return { user: null };
  }

  try {
    const session = await getCurrentSession();
    const user: NavUser | null = session ? await buildAccountMenuUser(session) : null;
    return { user };
  } catch {
    return { user: null };
  }
}

export async function SiteHeader() {
  const { user } = await loadHeaderContext();
  return <HeaderNav user={user} />;
}