"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { HeartIcon, StrawberryIcon } from "./Icons";

const STORAGE_KEY = "kritammuort:hearts:v1";
const SYNC_EVENT = "kritammuort:hearts-sync";

function readLikedMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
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
    // Ignore storage quota / private mode restrictions
  }
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300] as const;

interface HeartButtonProps {
  artworkId: string;
  artworkTitle: string;
  initialCount: number;
  compact?: boolean;
}

export function HeartButton({
  artworkId,
  artworkTitle,
  initialCount,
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

  const label = liked
    ? `Togli il cuore da "${artworkTitle}" (${count} cuori)`
    : `Lascia un cuore a "${artworkTitle}" (${count} cuori)`;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={liked}
      aria-label={label}
      className={`relative inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] min-w-[44px] cursor-pointer select-none transition-all ${
        compact ? "px-3.5 py-2 text-sm" : "px-5 py-2.5 text-base"
      } ${
        liked
          ? "gel-button text-bg-deep font-bold"
          : "gel-button-glass text-cream font-semibold"
      }`}
    >
      <span className="relative inline-flex items-center justify-center">
        <HeartIcon
          key={burstId}
          filled={liked}
          className={`w-5 h-5 ${
            liked ? "text-strawberry heart-pop" : "text-candy-pink"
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

      {!compact && (
        <span>{liked ? "Cuore lasciato" : "Lascia un cuore"}</span>
      )}
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
