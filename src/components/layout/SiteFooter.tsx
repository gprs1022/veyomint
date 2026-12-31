import Link from "next/link";
import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { SocialIconRow } from "@/components/layout/SocialLinks";

type FooterLink = { label: string; href: string; accent?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Studios",
    links: [
      { label: "All Services", href: "/services" },
      { label: "Technology Studio", href: "/services/technology" },
      { label: "Creator Studio", href: "/services/creative" },
      { label: "Creative Store", href: "/store" },
      { label: "Work with Veyomint", href: "/store/creators/apply" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Service Regions", href: "/locations" },
    ],
  },
  {
    title: "Products & Academy",
    links: [
      { label: "All Products", href: "/products" },
      { label: "KagazGo Privacy", href: "/products/kagazgo/privacy" },
      { label: "Balloon Kingdom Privacy", href: "/products/balloon-kingdom/privacy" },
      { label: "Veyomint Academy", href: "/academy", accent: true },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Veyomint", href: "/about" },
      { label: "Team", href: "/team" },
      { label: "Blog & Insights", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

const PHONES = [
  { label: "Technology Studio", display: "+91 74711 78742", tel: "+917471178742" },
  { label: "Creator Studio", display: "+91 88158 28455", tel: "+918815828455" },
];

export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      {/* Middle: brand details and link columns */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 pt-16 pb-16 sm:px-6 md:grid-cols-3 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="col-span-2 md:col-span-3 lg:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5 text-lg font-semibold">
            <Image src="/logo.png" alt="Veyomint logo" width={32} height={32} className="h-8 w-8 rounded-full" />
            <span>Veyomint</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--text-muted)]">
            Technology Company &amp; Creator Studio. Idea, product, story, growth.
          </p>
          <ul className="mt-6 space-y-3">
            {PHONES.map((phone) => (
              <li key={phone.tel}>
                <span className="block text-xs text-[var(--text-muted)]">{phone.label}</span>
                <a
                  href={`tel:${phone.tel}`}
                  className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  {phone.display}
                </a>
              </li>
            ))}
          </ul>
          <SocialIconRow variant="pill" className="mt-6" />
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="lg:col-span-2 lg:first-of-type:col-start-6">
            <h3 className="font-[var(--font-jetbrains-mono)] text-xs tracking-wider text-[var(--text-muted)] uppercase">
              {col.title}
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`inline-flex min-h-6 items-center transition-[color,transform] duration-300 hover:translate-x-1 ${
                      link.accent
                        ? "text-[var(--accent-creative-ink)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Legal row */}
      <div className="border-t border-[var(--border-subtle)] py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Veyomint. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/faqs" className="inline-flex min-h-6 items-center hover:text-[var(--text-primary)]">
              FAQs
            </Link>
            <Link href="/privacy" className="inline-flex min-h-6 items-center hover:text-[var(--text-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex min-h-6 items-center hover:text-[var(--text-primary)]">
              Terms of Service
            </Link>
            <a
              href="#"
              className="group inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Back to top
              <ArrowUp
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
