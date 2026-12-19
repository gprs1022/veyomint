import type { Metadata } from "next";
import Link from "next/link";
import { CreatorApplicationForm } from "@/components/store/CreatorApplicationForm";

export const metadata: Metadata = {
  title: "Apply as a Voice-Over Artist",
  description: "Join the verified Veyomint Creative Store voice-over roster for Hindi and regional animation storytelling.",
};

export default function ApplyVoiceArtistPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/store/voice-artists" className="text-xs font-semibold text-[var(--accent-tech-ink)] hover:underline">
        ← Back to Voice Artists
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Apply as a Voice-Over Artist</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Share your studio demo, preferred languages, genres, and rate per minute. Approved artists are featured on Veyomint Creative Store for direct creator bookings.
      </p>
      <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <CreatorApplicationForm roleType="voice_artist" />
      </div>
    </div>
  );
}
