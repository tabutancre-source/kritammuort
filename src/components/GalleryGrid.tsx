"use client";

import { useSyncExternalStore } from "react";
import type { Artwork } from "@/lib/mock-artworks";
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
      <p className="text-moon text-sm sm:text-base max-w-sm leading-relaxed">
        I pennelli si stanno scaldando: torna a fare un giro tra poco per
        scoprire i primi colori.
      </p>
    </section>
  );
}

function subscribeLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getEmptyParamSnapshot(): boolean {
  return new URLSearchParams(window.location.search).get("empty") === "1";
}

function getServerEmptySnapshot(): boolean {
  return false;
}

export function GalleryGrid({ artworks }: { artworks: Artwork[] }) {
  const forceEmpty = useSyncExternalStore(
    subscribeLocation,
    getEmptyParamSnapshot,
    getServerEmptySnapshot
  );

  if (forceEmpty || artworks.length === 0) {
    return <EmptyGalleryState />;
  }

  return (
    <section aria-label="Opere in galleria">
      <div className="columns-2 md:columns-3 lg:columns-4 gap-[14px]">
        {artworks.map((artwork, index) => (
          <ArtCard
            key={artwork.id}
            artwork={artwork}
            priority={index < 2}
          />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-moon text-sm">
        <StrawberryIcon className="w-4 h-4" />
        <span>Tocca un disegno per guardarlo da vicino</span>
      </div>
    </section>
  );
}
