import Link from "next/link";
import { Mic2 } from "lucide-react";
import { listActiveVoiceArtists } from "@/modules/store/store.repo";
import { formatMinorCurrency } from "@/modules/cms/cms.types";

export const dynamic = "force-dynamic";

export default async function VoiceArtistsPage() {
  const artists = await listActiveVoiceArtists();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Voice Artists Marketplace</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Verified Hindi &amp; regional narrators for horror, moral, documentary, and kids animation.
          </p>
        </div>
        <Link
          href="/store/voice-artists/apply"
          className="rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)] transition hover:opacity-90"
        >
          Apply as Voice Artist
        </Link>
      </div>

      {artists.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <Mic2 className="mx-auto h-8 w-8 text-[var(--accent-tech-ink)]" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold">Verified Roster Onboarding</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[var(--text-muted)]">
            We only publish verified voice artists with authentic studio demos. Apply below to join our roster.
          </p>
          <Link
            href="/store/voice-artists/apply"
            className="mt-5 inline-flex rounded-lg bg-[var(--accent-creative)] px-5 py-2.5 text-xs font-semibold text-[var(--text-inverse)]"
          >
            Submit Voice Demo Application
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {artists.map((artist) => {
            const langs = Array.isArray(artist.languagesJson) ? artist.languagesJson.map(String) : [];
            const styles = Array.isArray(artist.stylesJson) ? artist.stylesJson.map(String) : [];
            return (
              <article key={artist.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{artist.name}</h2>
                    <p className="text-xs text-[var(--text-muted)]">{artist.gender} • {langs.join(", ")}</p>
                  </div>
                  <span className="font-[var(--font-jetbrains-mono)] text-sm font-bold text-[var(--accent-creative-ink)]">
                    {formatMinorCurrency(artist.ratePerMinMinor, artist.currency)}/min
                  </span>
                </div>
                {styles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {styles.map((s) => (
                      <span key={s} className="rounded-full bg-[var(--accent-tech-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-tech-ink)]">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                {artist.goodFor && <p className="mt-3 text-xs text-[var(--text-secondary)]">{artist.goodFor}</p>}
                {artist.sampleAudioUrl && (
                  <audio controls preload="none" src={artist.sampleAudioUrl} className="mt-4 w-full" />
                )}
                <a
                  href={`https://wa.me/918815828455?text=${encodeURIComponent(`Hi Veyomint Creator Studio, I want to book voice artist ${artist.name}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex rounded-lg bg-[var(--accent-creative)] px-4 py-2 text-xs font-semibold text-[var(--text-inverse)]"
                >
                  Book via WhatsApp
                </a>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
