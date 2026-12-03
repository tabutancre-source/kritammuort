import type { Artwork } from "@/lib/artwork-types";
import { ArtCard } from "./ArtCard";
import { MoonIcon, StrawberryIcon } from "./Icons";

export function EmptyGalleryState() {
  return (
    <section
      aria-label="Galleria vuota"
      className="glass-panel rounded-[28px] px-6 py-14 sm:py-20 max-w-lg mx-auto text-center flex flex-col items-center gap-4"
    >
      <div className="w-16 h-16 rounded-full bg-bg-deep/75 border border-white/20 flex items-center justify-center text-candy-pink shadow-lg">
        <MoonIcon className="w-8 h-8" />
      </div>
      <p className="font-display text-xl sm:text-2xl font-semibold text-cream leading-relaxed">
        Ancora nessun disegno qui… il primo arriva presto{" "}
        <span role="img" aria-label="fragola">
          🍓
        </span>
      </p>
      <p className="text-cream/90 text-sm sm:text-base max-w-sm leading-relaxed">
        I pennelli si stanno scaldando: torna a fare un giro tra poco per
        scoprire i primi colori.
      </p>
    </section>
  );
}

export function GalleryGrid({ artworks }: { artworks: Artwork[] }) {
  if (artworks.length === 0) {
    return <EmptyGalleryState />;
  }

  const gridClass =
    artworks.length === 1
      ? "grid grid-cols-1 max-w-md mx-auto gap-[14px] items-start"
      : artworks.length === 2
        ? "grid grid-cols-2 max-w-3xl mx-auto gap-[14px] items-start"
        : artworks.length === 3
          ? "grid grid-cols-2 md:grid-cols-3 gap-[14px] items-start"
          : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[14px] items-start";

  return (
    <section aria-label="Opere in galleria">
      <div className={gridClass}>
        {artworks.map((artwork, index) => (
          <ArtCard
            key={artwork.id}
            artwork={artwork}
            priority={index < 2}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-bg-deep/75 border border-white/20 px-4 py-1.5 text-cream text-xs sm:text-sm font-medium shadow-md">
          <StrawberryIcon className="w-4 h-4 shrink-0" />
          <span>Scegli un disegno per guardarlo da vicino</span>
        </p>
      </div>
    </section>
  );
}
