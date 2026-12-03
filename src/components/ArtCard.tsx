import Image from "next/image";
import Link from "next/link";
import type { Artwork } from "@/lib/mock-artworks";
import { HeartButton } from "./HeartButton";

interface ArtCardProps {
  artwork: Artwork;
  priority?: boolean;
}

export function ArtCard({ artwork, priority = false }: ArtCardProps) {
  return (
    <article className="glass-panel jelly-card group relative break-inside-avoid mb-[14px] p-2 sm:p-2.5 flex flex-col gap-2.5">
      <div
        className="relative overflow-hidden w-full"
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
      </div>

      <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-1 sm:px-1.5 pb-0.5">
        <h2 className="min-w-0 flex-1 font-display font-semibold text-sm sm:text-base lg:text-lg leading-snug text-cream break-words">
          <Link
            href={`/opera/${artwork.slug}`}
            className="after:absolute after:inset-0 after:rounded-[28px] hover:text-candy-pink transition-colors"
          >
            {artwork.title}
          </Link>
        </h2>

        <div className="relative z-10 shrink-0">
          <HeartButton
            artworkId={artwork.id}
            artworkTitle={artwork.title}
            initialCount={artwork.heartCount}
            compact
          />
        </div>
      </div>
    </article>
  );
}
