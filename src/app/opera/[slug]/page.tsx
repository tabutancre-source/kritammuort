import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtworkStage } from "@/components/ArtworkStage";
import { HeartButton } from "@/components/HeartButton";
import { HeartsProvider } from "@/components/HeartsProvider";
import { ArrowLeftIcon, SparkleIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import { ShareButton } from "@/components/ShareButton";
import { formatItalianDate } from "@/lib/artwork-types";
import {
  getPublishedArtworks,
  getPublishedArtworkWithNeighbors,
  PLACEHOLDER_ARTWORK_SLUG,
} from "@/lib/artworks";
import { getHeartCounts } from "@/lib/hearts";
import { getSiteSettings } from "@/lib/site-settings";

interface OperaPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const artworks = await getPublishedArtworks();

  if (artworks.length === 0) {
    return [{ slug: PLACEHOLDER_ARTWORK_SLUG }];
  }

  return artworks.map((artwork) => ({
    slug: artwork.slug,
  }));
}

export async function generateMetadata({
  params,
}: OperaPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_ARTWORK_SLUG) {
    return {
      title: "Opera non trovata",
    };
  }

  const [data, settings] = await Promise.all([
    getPublishedArtworkWithNeighbors(slug),
    getSiteSettings(),
  ]);

  if (!data) {
    return {
      title: "Opera non trovata",
    };
  }

  const { artwork } = data;
  const description =
    artwork.description ??
    `Illustrazione digitale "${artwork.title}" dalla galleria ${settings.siteTitle}.`;
  const ogImageUrl = artwork.ogUrl || "/opengraph-image";

  return {
    title: artwork.title,
    description,
    openGraph: {
      title: artwork.title,
      description,
      type: "article",
      locale: "it_IT",
      siteName: settings.siteTitle,
      url: `/opera/${artwork.slug}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: artwork.altText || artwork.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: artwork.title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function OperaPage({ params }: OperaPageProps) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_ARTWORK_SLUG) {
    notFound();
  }

  const [data, heartCounts, settings] = await Promise.all([
    getPublishedArtworkWithNeighbors(slug),
    getHeartCounts(),
    getSiteSettings(),
  ]);

  if (!data) {
    notFound();
  }

  const { artwork, prev, next, index, total } = data;
  const formattedDate = formatItalianDate(artwork.madeOn);

  return (
    <PageShell siteTitle={settings.siteTitle}>
      <div className="max-w-4xl mx-auto flex flex-col gap-5 sm:gap-6">
        <div>
          <Link
            href="/"
            className="gel-button-glass inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 py-2 text-sm font-semibold"
          >
            <ArrowLeftIcon className="w-4 h-4 text-candy-pink" />
            <span>Torna alla galleria</span>
          </Link>
        </div>

        <ArtworkStage
          artwork={artwork}
          prev={prev}
          next={next}
          index={index}
          total={total}
        />

        <section
          aria-labelledby="artwork-title"
          className="glass-panel rounded-[28px] p-5 sm:p-7 flex flex-col gap-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1.5">
              <h1
                id="artwork-title"
                className="font-display font-bold text-2xl sm:text-4xl text-cream"
              >
                {artwork.title}
              </h1>
              {formattedDate && (
                <p className="text-sm text-cream/90">
                  Disegnato il {formattedDate}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <HeartsProvider
                artworkIds={[artwork.id]}
                initialCounts={{ [artwork.id]: heartCounts[artwork.id] ?? 0 }}
              >
                <HeartButton
                  artworkId={artwork.id}
                  artworkTitle={artwork.title}
                />
              </HeartsProvider>
              <ShareButton
                title={artwork.title}
                text={artwork.description}
                slugPath={`/opera/${artwork.slug}`}
              />
            </div>
          </div>

          {artwork.description && (
            <p className="text-cream/95 text-base sm:text-lg leading-relaxed max-w-2xl">
              {artwork.description}
            </p>
          )}

          {artwork.tags.length > 0 && (
            <ul
              aria-label="Parole chiave dell'opera"
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              {artwork.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs sm:text-sm font-semibold bg-bg-deep/80 text-candy-lilac border border-white/15"
                >
                  <SparkleIcon className="w-3 h-3 text-candy-pink" />
                  <span>#{tag}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PageShell>
  );
}
