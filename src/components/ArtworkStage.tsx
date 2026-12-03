"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Artwork } from "@/lib/artwork-types";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons";

interface ArtworkStageProps {
  artwork: Artwork;
  prev: Artwork;
  next: Artwork;
  index: number;
  total: number;
}

export function ArtworkStage({
  artwork,
  prev,
  next,
  index,
  total,
}: ArtworkStageProps) {
  const router = useRouter();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const hasNeighbors = total > 1;

  useEffect(() => {
    if (!hasNeighbors) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        return;
      }
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft") {
        router.push(`/opera/${prev.slug}`);
      } else if (event.key === "ArrowRight") {
        router.push(`/opera/${next.slug}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasNeighbors, prev.slug, next.slug, router]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasNeighbors) return;
    const touch = e.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasNeighbors || !touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Gesto swipe nettamente orizzontale, senza mai bloccare lo scroll verticale
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (dx > 0) {
        router.push(`/opera/${prev.slug}`);
      } else {
        router.push(`/opera/${next.slug}`);
      }
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="glass-panel rounded-[28px] p-3 sm:p-4 relative select-none touch-pan-y"
      >
        <div
          className="relative overflow-hidden mx-auto flex items-center justify-center max-h-[72dvh]"
          style={{
            borderRadius: "var(--radius-thumb)",
            backgroundColor: artwork.blurTint,
            backgroundImage: `radial-gradient(circle at 50% 45%, rgba(255, 200, 168, 0.3), ${artwork.blurTint} 80%)`,
          }}
        >
          <Image
            src={artwork.displayUrl}
            alt={artwork.altText}
            width={artwork.width}
            height={artwork.height}
            unoptimized
            priority
            className="w-auto h-auto max-h-[70dvh] max-w-full object-contain block mx-auto"
          />
        </div>

        {/* Frecce laterali su schermi medi/grandi */}
        {hasNeighbors && (
          <>
            <Link
              href={`/opera/${prev.slug}`}
              aria-label={`Opera precedente: ${prev.title}`}
              className="hidden sm:inline-flex gel-button-glass absolute left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full items-center justify-center shadow-xl"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </Link>

            <Link
              href={`/opera/${next.slug}`}
              aria-label={`Opera successiva: ${next.title}`}
              className="hidden sm:inline-flex gel-button-glass absolute right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full items-center justify-center shadow-xl"
            >
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          </>
        )}
      </div>

      {/* Controlli di navigazione tra opere sempre comodi su mobile e desktop */}
      {hasNeighbors && (
        <>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-0.5">
            <Link
              href={`/opera/${prev.slug}`}
              aria-label={`Opera precedente: ${prev.title}`}
              className="gel-button-glass min-w-0 justify-self-start max-w-full inline-flex items-center gap-1.5 sm:gap-2 rounded-full min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <ArrowLeftIcon className="w-4 h-4 shrink-0 text-candy-lilac" />
              <span className="truncate">{prev.title}</span>
            </Link>

            <span
              aria-label={`Opera ${index + 1} di ${total}`}
              className="rounded-full bg-bg-deep/75 border border-white/20 px-3 py-1 text-xs sm:text-sm text-cream font-semibold tabular-nums shadow-sm"
            >
              {index + 1} / {total}
            </span>

            <Link
              href={`/opera/${next.slug}`}
              aria-label={`Opera successiva: ${next.title}`}
              className="gel-button-glass min-w-0 justify-self-end max-w-full inline-flex items-center gap-1.5 sm:gap-2 rounded-full min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <span className="truncate">{next.title}</span>
              <ArrowRightIcon className="w-4 h-4 shrink-0 text-candy-lilac" />
            </Link>
          </div>

          <div className="sm:hidden flex justify-center">
            <p className="rounded-full bg-bg-deep/75 border border-white/20 px-3.5 py-1 text-center text-xs text-cream/95">
              Scorri a destra o a sinistra sull&apos;immagine per cambiare opera
            </p>
          </div>
        </>
      )}
    </div>
  );
}
