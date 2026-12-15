import type { Metadata } from "next";
import Link from "next/link";
import { StudioType } from "@prisma/client";
import { getPublishedServices } from "@/modules/cms/cms.repo";

export const metadata: Metadata = {
  title: "Creator Studio",
  description:
    "2D & 3D character animation, Blender pipelines, motion graphics, explainers, and retention-focused video editing.",
};

export default async function CreativeStudioPage() {
  const services = await getPublishedServices(StudioType.CREATIVE);

  return (
    <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Creator Studio
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          2D/3D Animation &amp; Visual Storytelling
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Character animation, product explainers, and high-retention editorial production shaped by our ToonAcharya studio workflows.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <div>
              <h2 className="text-xl font-semibold">{service.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{service.fullDesc}</p>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-[var(--text-muted)]">
                {service.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
              <Link
                href={`/services/${service.slug}`}
                className="text-sm font-semibold text-emerald-300 hover:text-emerald-200"
              >
                View deliverables →
              </Link>
              <Link
                href={`/contact?studio=creative&service=${encodeURIComponent(service.slug)}`}
                className="rounded-lg bg-[var(--accent-creative)] px-3.5 py-2 text-xs font-semibold text-[var(--text-inverse)]"
              >
                Book production
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
