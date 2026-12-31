import Link from "next/link";
import { GraduationCap, ClipboardList, ShoppingBag, UserCog } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import {
  ACCOUNT_APPLICATION_STATUS_NAV_LABEL,
  ACCOUNT_APPLICATION_STATUS_PATH,
} from "@/modules/account/account-hub.copy";
import { shouldShowMarketplaceRolesNav } from "@/modules/account/account-marketplace-visibility";
import { CAPABILITY_LABELS } from "@/modules/account/capabilities.schema";
import { listUserCapabilities } from "@/modules/account/capabilities.repo";
import { AdminPageHeader } from "@/components/admin/AdminDashboardUi";
import { PlatformCapability } from "@prisma/client";

const BASE_QUICK_LINKS = [
  {
    href: "/store/shop",
    icon: ShoppingBag,
    title: "Browse store",
    detail: "Digital assets and bundles",
  },
  {
    href: "/academy",
    icon: GraduationCap,
    title: "Explore academy",
    detail: "Courses and live classes",
  },
  {
    href: "/account/profile",
    icon: UserCog,
    title: "My profile",
    detail: "Contact details and security",
  },
] as const;

export default async function AccountOverviewPage() {
  const session = await requireUser();
  const capabilities = await listUserCapabilities(session.user.id);
  const activeLabels = capabilities
    .filter((c) => c.status === "ACTIVE")
    .map((c) => CAPABILITY_LABELS[c.capability]);

  const isStaff = session.user.role === "SUPER_ADMIN" || session.user.role === "ACADEMY_ADMIN";
  const firstName = session.user.name.split(/\s+/)[0];
  const showApplicationStatus = shouldShowMarketplaceRolesNav(session.user, capabilities);
  const pendingPartner = capabilities.find(
    (c) =>
      c.status === "PENDING" &&
      (c.capability === PlatformCapability.SELLER ||
        c.capability === PlatformCapability.SCRIPT_WRITER ||
        c.capability === PlatformCapability.VOICE_ARTIST),
  );

  const quickLinks = showApplicationStatus
    ? [
        ...BASE_QUICK_LINKS,
        {
          href: ACCOUNT_APPLICATION_STATUS_PATH,
          icon: ClipboardList,
          title: ACCOUNT_APPLICATION_STATUS_NAV_LABEL,
          detail: "Seller, writer, or voice artist review",
        },
      ]
    : [...BASE_QUICK_LINKS];

  return (
  <>
      <AdminPageHeader
        label="Account"
        title={`Welcome back, ${firstName}`}
        description={
          activeLabels.length > 0
            ? activeLabels.join(" · ")
            : "Manage purchases, courses, and profile settings."
        }
      />

      {pendingPartner && showApplicationStatus ? (
        <p className="mb-4 text-sm text-[var(--text-secondary)]">
          {CAPABILITY_LABELS[pendingPartner.capability]} application is pending —{" "}
          <Link href={ACCOUNT_APPLICATION_STATUS_PATH} className="font-medium text-[var(--accent-tech-ink)] hover:underline">
            View status
          </Link>
          .
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 transition-colors hover:border-[var(--border-medium)]"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              <item.icon
                className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--accent-creative-ink)]"
                aria-hidden="true"
              />
            </span>
            <span>
              <span className="block font-medium text-[var(--text-primary)]">{item.title}</span>
              <span className="mt-1 block text-sm text-[var(--text-muted)]">{item.detail}</span>
            </span>
          </Link>
        ))}
      </div>

      {isStaff ? (
        <div className="rounded-[var(--radius-xl)] border border-[var(--border-creative)] bg-[var(--accent-creative-bg)] p-6">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Work dashboard</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {session.user.role === "SUPER_ADMIN" ? "Super Admin" : "Academy Admin"}
            {session.user.staffAcademy ? ` · ${session.user.staffAcademy.name}` : ""} — open staff tools or return
            here for personal purchases.
          </p>
          <Link
            href={session.user.role === "SUPER_ADMIN" ? "/super-admin" : "/academy-admin"}
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[var(--accent-creative)] px-4 text-sm font-semibold text-[var(--text-inverse)]"
          >
            Go to work dashboard
          </Link>
        </div>
      ) : null}
    </>
  );
}