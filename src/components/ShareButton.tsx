"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/site";
import { CheckIcon, ShareIcon } from "./Icons";

interface ShareButtonProps {
  title: string;
  text?: string;
  slugPath: string;
}

export function ShareButton({ title, text, slugPath }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? new URL(slugPath, window.location.origin).toString()
        : slugPath;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: text ?? SITE_CONFIG.artworkShareText(title),
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        // In caso di mancato supporto sul dispositivo desktop, passa al fallback copia link
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 2400);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className="gel-button-glass inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] px-5 py-2.5 text-base font-semibold cursor-pointer select-none"
      >
        {copied ? (
          <>
            <CheckIcon className="w-5 h-5 text-candy-pink" />
            <span>Link copiato! ✨</span>
          </>
        ) : (
          <>
            <ShareIcon className="w-5 h-5 text-candy-lilac" />
            <span>Condividi</span>
          </>
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Link copiato!" : ""}
      </span>
    </>
  );
}
