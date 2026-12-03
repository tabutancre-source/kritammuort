import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { GlassNav } from "./GlassNav";
import { BatIcon, MoonIcon, SparkleIcon, StrawberryIcon } from "./Icons";
import { MOCK_SITE_SETTINGS } from "@/lib/mock-artworks";

const STARS = [
  { top: "7%", left: "11%", size: "w-2.5 h-2.5", delay: "0s" },
  { top: "13%", left: "84%", size: "w-3 h-3", delay: "1.1s" },
  { top: "24%", left: "6%", size: "w-2 h-2", delay: "2.3s" },
  { top: "31%", left: "92%", size: "w-2.5 h-2.5", delay: "0.7s" },
  { top: "48%", left: "4%", size: "w-3 h-3", delay: "1.9s" },
  { top: "56%", left: "95%", size: "w-2 h-2", delay: "3.1s" },
  { top: "74%", left: "9%", size: "w-2.5 h-2.5", delay: "1.4s" },
  { top: "81%", left: "89%", size: "w-3 h-3", delay: "2.7s" },
] as const;

function NavFallback() {
  return (
    <div className="flex justify-center pt-5 pb-1 px-4">
      <Link
        href="/"
        className="glass-panel inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-cream font-display font-semibold"
      >
        <MoonIcon className="w-4 h-4 text-candy-pink" />
        <span>{MOCK_SITE_SETTINGS.siteTitle}</span>
      </Link>
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex-1 flex flex-col min-h-dvh">
      {/* Link accessibile per saltare direttamente al contenuto */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 gel-button rounded-full px-5 py-3 font-bold"
      >
        Salta al contenuto
      </a>

      {/* Cielo crepuscolare decorativo con stelline e piccolo pipistrello */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div
          className="absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[300px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, var(--candy-lilac) 0%, transparent 70%)",
          }}
        />
        {STARS.map((star, idx) => (
          <span
            key={idx}
            style={{ top: star.top, left: star.left, animationDelay: star.delay }}
            className={`absolute ${star.size} text-cream/65 star-twinkle`}
          >
            <SparkleIcon className="w-full h-full" />
          </span>
        ))}
        <span className="hidden lg:block absolute top-20 right-[14%] text-bg-deep/55 rotate-6">
          <BatIcon className="w-9 h-5" />
        </span>
      </div>

      <Suspense fallback={<NavFallback />}>
        <GlassNav />
      </Suspense>

      <main
        id="main-content"
        className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-16 page-enter"
      >
        {children}
      </main>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 md:pb-10">
        <div className="glass-panel rounded-full px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-cream">
          <span className="inline-flex items-center gap-2 font-display font-medium">
            <StrawberryIcon className="w-4 h-4" />
            <span>{MOCK_SITE_SETTINGS.siteTitle}</span>
          </span>
          <span className="text-moon text-xs sm:text-sm">
            Disegnato a mano con Krita, un livello alla volta ✨
          </span>
        </div>
      </footer>
    </div>
  );
}
