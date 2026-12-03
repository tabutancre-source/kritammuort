"use client";

import { useState, type CSSProperties } from "react";
import { useHearts } from "./HeartsProvider";
import { HeartIcon, StrawberryIcon } from "./Icons";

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
  const hearts = useHearts();
  const [burstId, setBurstId] = useState(0);

  const liked = hearts ? hearts.isHearted(artworkId) : false;
  const count = hearts ? hearts.getCount(artworkId, initialCount) : initialCount;
  const pending = hearts ? hearts.isPending(artworkId) : false;
  const showCount = count > 0;

  const handleToggle = async () => {
    if (!hearts || pending) return;
    if (!liked) {
      setBurstId((prev) => prev + 1);
    }
    await hearts.toggleHeart(artworkId);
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
      disabled={pending}
      aria-pressed={liked}
      className={`relative inline-flex items-center justify-center rounded-full cursor-pointer select-none transition-all disabled:cursor-wait ${sizeClass} ${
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
