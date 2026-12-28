import { formatMinorCurrency } from "@/modules/cms/cms.types";
import { listActiveScriptWriters, listActiveVoiceArtists } from "@/modules/store/store.repo";

export const CREATOR_ROLE_FILTERS = [
  { id: "all", label: "All" },
  { id: "voice_artist", label: "Voice artists" },
  { id: "script_writer", label: "Script writers" },
  { id: "animator", label: "Animators" },
  { id: "bg_designer", label: "BG designers" },
  { id: "character_designer", label: "Character designers" },
  { id: "video_editor", label: "Video editors" },
] as const;

export type CreatorRoleFilter = (typeof CREATOR_ROLE_FILTERS)[number]["id"];

export type MarketplaceCreator = {
  id: string;
  slug: string;
  name: string;
  role: Exclude<CreatorRoleFilter, "all">;
  roleLabel: string;
  niche: string;
  rateLabel: string;
  turnaroundLabel: string;
  avatarUrl: string | null;
  verified: boolean;
  sampleHref?: string;
  hireHref: string;
};

const HIRE_WHATSAPP = "918815828455";

function hireMessage(name: string, role: string) {
  return `Hi Veyomint Creator Studio, I want to hire ${name} (${role}) through Veyomint.`;
}

export async function listApprovedMarketplaceCreators(): Promise<MarketplaceCreator[]> {
  const [voices, writers] = await Promise.all([listActiveVoiceArtists(), listActiveScriptWriters()]);

  const voiceRows: MarketplaceCreator[] = voices.map((artist) => {
    const langs = Array.isArray(artist.languagesJson) ? artist.languagesJson.map(String) : [];
    return {
      id: artist.id,
      slug: artist.slug,
      name: artist.name,
      role: "voice_artist",
      roleLabel: "Voice artist",
      niche: artist.goodFor || langs.join(", ") || artist.gender,
      rateLabel: `${formatMinorCurrency(artist.ratePerMinMinor, artist.currency)}/min`,
      turnaroundLabel: "Studio booking · demo on profile",
      avatarUrl: artist.avatarUrl,
      verified: true,
      sampleHref: artist.sampleAudioUrl ?? undefined,
      hireHref: `https://wa.me/${HIRE_WHATSAPP}?text=${encodeURIComponent(hireMessage(artist.name, "Voice artist"))}`,
    };
  });

  const writerRows: MarketplaceCreator[] = writers.map((writer) => ({
    id: writer.id,
    slug: writer.slug,
    name: writer.name,
    role: "script_writer",
    roleLabel: "Script writer",
    niche: writer.category,
    rateLabel: `${formatMinorCurrency(writer.ratePerScriptMinor, "INR")}/script`,
    turnaroundLabel: writer.wordCountLabel,
    avatarUrl: writer.avatarUrl,
    verified: true,
    hireHref: `https://wa.me/${HIRE_WHATSAPP}?text=${encodeURIComponent(hireMessage(writer.name, "Script writer"))}`,
  }));

  return [...voiceRows, ...writerRows].sort((a, b) => a.name.localeCompare(b.name));
}

export function filterMarketplaceCreators(
  creators: MarketplaceCreator[],
  role: CreatorRoleFilter,
): MarketplaceCreator[] {
  if (role === "all") return creators;
  return creators.filter((c) => c.role === role);
}