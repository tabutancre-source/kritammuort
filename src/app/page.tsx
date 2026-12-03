import { GalleryGrid } from "@/components/GalleryGrid";
import { HeartsProvider } from "@/components/HeartsProvider";
import { SparkleIcon, StrawberryIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import { getPublishedArtworks } from "@/lib/artworks";
import { getHeartCounts } from "@/lib/hearts";
import { getSiteSettings } from "@/lib/site-settings";

export default async function HomePage() {
  const [artworks, heartCounts, settings] = await Promise.all([
    getPublishedArtworks(),
    getHeartCounts(),
    getSiteSettings(),
  ]);

  return (
    <PageShell siteTitle={settings.siteTitle}>
      <section className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 px-2">
        <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 mb-3 text-xs sm:text-sm font-semibold text-cream bg-bg-deep/55 border border-white/20">
          <SparkleIcon className="w-3.5 h-3.5 text-candy-pink" />
          <span>Galleria d&apos;arte digitale</span>
          <StrawberryIcon className="w-3.5 h-3.5" />
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-cream mb-3">
          {settings.siteTitle}
        </h1>

        <p className="text-moon text-base sm:text-lg leading-relaxed">
          {settings.tagline}
        </p>
      </section>

      <HeartsProvider
        artworkIds={artworks.map((a) => a.id)}
        initialCounts={heartCounts}
      >
        <GalleryGrid artworks={artworks} />
      </HeartsProvider>
    </PageShell>
  );
}
