import type { ReactNode } from "react";
import { getSiteSettings } from "@/lib/site-settings";
import { GlassNav, SITE_CONTAINER_CLASS } from "./GlassNav";
import { BatIcon, SparkleIcon, StrawberryIcon } from "./Icons";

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

export async function PageShell({
  children,
  siteTitle,
}: {
  children: ReactNode;
  siteTitle?: string;
}) {
  const resolvedTitle = siteTitle ?? (await getSiteSettings()).siteTitle;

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

      <GlassNav siteTitle={resolvedTitle} />

      <main
        id="main-content"
        className={`relative z-10 flex-1 ${SITE_CONTAINER_CLASS} pt-6 pb-12 md:pb-16 page-enter`}
      >
        {children}
      </main>

      <footer
        className={`relative z-10 ${SITE_CONTAINER_CLASS} pb-[max(7rem,calc(5.5rem+env(safe-area-inset-bottom)))] md:pb-10`}
      >
        <div
          className="glass-panel rounded-full px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-cream"
          style={{
            background:
              "linear-gradient(160deg, rgba(30, 18, 54, 0.78) 0%, rgba(30, 18, 54, 0.88) 100%)",
          }}
        >
          <span className="inline-flex items-center gap-2 font-display font-medium">
            <StrawberryIcon className="w-4 h-4 shrink-0" />
            <span>{resolvedTitle}</span>
          </span>
          <span className="text-cream/90 text-xs sm:text-sm">
            Disegnato a mano con Krita, un livello alla volta ✨
          </span>
        </div>
      </footer>
    </div>
  );
}
