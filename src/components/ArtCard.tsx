import Image from "next/image";
import Link from "next/link";
import type { Artwork } from "@/lib/artwork-types";
import { HeartButton } from "./HeartButton";

interface ArtCardProps {
  artwork: Artwork;
  priority?: boolean;
}

export function ArtCard({ artwork, priority = false }: ArtCardProps) {
  return (
    <article className="glass-panel jelly-card group relative min-w-0 w-full p-2 sm:p-2.5 flex flex-col gap-2.5 has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-candy-pink has-[a:focus-visible]:outline-offset-3">
      <div
        className="relative isolate overflow-hidden w-full min-w-0"
        style={{
          borderRadius: "var(--radius-thumb)",
          backgroundColor: artwork.blurTint,
          backgroundImage: `radial-gradient(circle at 50% 40%, rgba(255, 200, 168, 0.35), ${artwork.blurTint} 75%)`,
          aspectRatio: `${artwork.width} / ${artwork.height}`,
        }}
      >
        <Image
          src={artwork.thumbUrl}
          alt={artwork.altText}
          width={artwork.width}
          height={artwork.height}
          unoptimized
          priority={priority}
          className="w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.02]"
        />

        {/* Su mobile il cuore galleggia nell'angolo dell'opera così il titolo ha tutta la larghezza */}
        <div className="sm:hidden absolute bottom-2 right-2 z-10">
          <HeartButton
            artworkId={artwork.id}
            artworkTitle={artwork.title}
            compact
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-1.5 pb-0.5">
        <h2 className="min-w-0 flex-1 font-display font-semibold text-sm sm:text-base lg:text-lg leading-snug text-cream">
          <Link
            href={`/opera/${artwork.slug}`}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-[28px] hover:text-candy-pink transition-colors"
          >
            {artwork.title}
          </Link>
        </h2>

        <div className="hidden sm:block relative z-10 shrink-0">
          <HeartButton
            artworkId={artwork.id}
            artworkTitle={artwork.title}
            compact
          />
        </div>
      </div>
    </article>
  );
}
