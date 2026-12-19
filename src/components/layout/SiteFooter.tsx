import Link from "next/link";
import Image from "next/image";
import { SocialIconRow } from "@/components/layout/SocialLinks";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold">
            <Image
              src="/logo.png"
              alt="Veyomint logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full"
            />
            <span>Veyomint</span>
          </Link>
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            Technology Company &amp; Creator Studio. Idea → Product → Story → Growth.
          </p>
          <div className="mt-3 space-y-1 text-xs text-[var(--text-muted)]">
            <p>
              Technology Studio:{" "}
              <a href="tel:+917471178742" className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                +91 74711 78742
              </a>
            </p>
            <p>
              Creator Studio:{" "}
              <a href="tel:+918815828455" className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                +91 88158 28455
              </a>
            </p>
          </div>
          <SocialIconRow variant="pill" className="mt-4" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Studios</h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link href="/services" className="hover:text-[var(--text-primary)]">
                All Services
              </Link>
            </li>
            <li>
              <Link href="/services/technology" className="hover:text-[var(--text-primary)]">
                Technology Studio
              </Link>
            </li>
            <li>
              <Link href="/services/creative" className="hover:text-[var(--text-primary)]">
                Creator Studio
              </Link>
            </li>
            <li>
              <Link href="/store" className="font-medium text-[var(--accent-tech-ink)] hover:opacity-80">
                Creative Store
              </Link>
            </li>
            <li>
              <Link href="/portfolio" className="hover:text-[var(--text-primary)]">
                Portfolio
              </Link>
            </li>
            <li>
              <Link href="/locations" className="hover:text-[var(--text-primary)]">
                Service Regions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Products &amp; Academy
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link href="/products" className="hover:text-[var(--text-primary)]">
                All Products
              </Link>
            </li>
            <li>
              <Link
                href="/products/kagazgo/privacy"
                className="hover:text-[var(--text-primary)]"
              >
                KagazGo Privacy
              </Link>
            </li>
            <li>
              <Link
                href="/products/balloon-kingdom/privacy"
                className="hover:text-[var(--text-primary)]"
              >
                Balloon Kingdom Privacy
              </Link>
            </li>
            <li>
              <Link href="/academy" className="font-medium text-[var(--accent-creative-ink)] hover:opacity-80">
                Veyomint Academy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)]">
            <li>
              <Link href="/about" className="hover:text-[var(--text-primary)]">
                About Veyomint
              </Link>
            </li>
            <li>
              <Link href="/team" className="hover:text-[var(--text-primary)]">
                Team
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-[var(--text-primary)]">
                Blog &amp; Insights
              </Link>
            </li>
            <li>
              <Link href="/careers" className="hover:text-[var(--text-primary)]">
                Careers
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[var(--text-primary)]">
                Start a Project
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Veyomint. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/faqs" className="hover:text-[var(--text-primary)]">
              FAQs
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text-primary)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--text-primary)]">
              Terms of Service
            </Link>
            <span>veyomint.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
