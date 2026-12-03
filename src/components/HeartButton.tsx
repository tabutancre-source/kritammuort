"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { HeartIcon, StrawberryIcon } from "./Icons";

const STORAGE_KEY = "kritammuort:hearts:v2";
const LEGACY_STORAGE_KEY = "kritammuort:hearts:v1";
const SYNC_EVENT = "kritammuort:hearts-sync";

function readLikedMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    // Pulisce eventuali stati fantasma lasciati dalla chiave S01 (v1)
    if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLikedMap(map: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignora eventuali restrizioni della navigazione privata / quota storage
  }
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300] as const;

interface HeartButtonProps {
  artworkId: string;
  artworkTitle: string;
  initialCount?: number;
  compact?: boolean;
}

export function HeartButton({
  artworkId,
  artworkTitle,
  initialCount = 0,
  compact = false,
}: HeartButtonProps) {
  const [liked, setLiked] = useState(false);
  const [burstId, setBurstId] = useState(0);

  useEffect(() => {
    const sync = () => {
      const map = readLikedMap();
      setLiked(Boolean(map[artworkId]));
    };
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [artworkId]);

  const count = initialCount + (liked ? 1 : 0);
  const showCount = count > 0;

  const handleToggle = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    if (nextLiked) {
      setBurstId((prev) => prev + 1);
    }
    const map = readLikedMap();
    if (nextLiked) {
      map[artworkId] = true;
    } else {
      delete map[artworkId];
    }
    writeLikedMap(map);
  };

  const sizeClass = compact
    ? showCount
      ? "min-h-[44px] min-w-[44px] px-3.5 py-2 gap-1.5 text-sm"
      : "w-11 h-11 p-0 text-sm"
    : "min-h-[44px] min-w-[44px] px-5 py-2.5 gap-2 text-base";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={liked}
      className={`relative inline-flex items-center justify-center rounded-full cursor-pointer select-none transition-all ${sizeClass} ${
        liked
          ? "gel-button text-bg-deep font-bold"
          : "gel-button-glass text-cream font-semibold"
      }`}
    >
      <span className="relative inline-flex items-center justify-center">
        <HeartIcon
          key={burstId}
          filled={liked}
          style={
            liked
              ? { fill: "var(--strawberry)", stroke: "var(--bg-deep)" }
              : undefined
          }
          className={`w-5 h-5 ${
            liked ? "text-bg-deep heart-pop" : "text-candy-pink"
          }`}
        />

        {burstId > 0 && liked && (
          <span
            key={`burst-${burstId}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {BURST_ANGLES.map((angle, idx) => (
              <span
                key={angle}
                className="heart-burst-particle"
                style={{ "--angle": `${angle}deg` } as CSSProperties}
              >
                {idx % 2 === 0 ? (
                  <HeartIcon filled className="w-3.5 h-3.5 text-strawberry" />
                ) : (
                  <StrawberryIcon className="w-3.5 h-3.5" />
                )}
              </span>
            ))}
          </span>
        )}
      </span>

      {compact ? (
        <span className="sr-only">
          {liked ? "Cuore lasciato" : "Lascia un cuore"} a {artworkTitle}
          {showCount ? ", cuori: " : ""}
        </span>
      ) : (
        <span>
          {liked ? "Cuore lasciato" : "Lascia un cuore"}
          <span className="sr-only">
            {" "}
            a {artworkTitle}
            {showCount ? ", cuori: " : ""}
          </span>
        </span>
      )}

      {showCount && <span className="tabular-nums">{count}</span>}
    </button>
  );
}
