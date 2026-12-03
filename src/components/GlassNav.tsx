import { Suspense } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site";
import { GridIcon, MoonIcon, SparkleIcon, StrawberryIcon } from "./Icons";
import { DesktopNavLinks, MobileNavLinks } from "./NavLinks";

const NAV_ITEMS = [
  { href: "/", label: "Galleria", icon: GridIcon },
  { href: "/chi-sono", label: "Chi sono", icon: SparkleIcon },
] as const;

export const SITE_CONTAINER_CLASS =
  "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8";

function DesktopNavLinksFallback() {
  return (
    <ul className="flex items-center gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            className="inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 py-2 text-sm font-semibold text-cream hover:bg-white/10 transition-all"
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MobileNavLinksFallback() {
  return (
    <>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="inline-flex items-center justify-center gap-2 rounded-full min-h-[46px] min-w-[122px] px-4 py-2 text-sm font-semibold text-cream hover:bg-white/10 transition-all"
        >
          <Icon className="w-4 h-4" />
          <span>{label}</span>
        </Link>
      ))}
    </>
  );
}

export function GlassNav({
  siteTitle = SITE_CONFIG.name,
}: {
  siteTitle?: string;
}) {
  return (
    <>
      {/* Desktop: barra a pillola centrata nella stessa gabbia di griglia e footer */}
      <header
        className={`hidden md:flex sticky top-4 z-40 justify-center pt-2 pointer-events-none ${SITE_CONTAINER_CLASS}`}
      >
        <nav
          aria-label="Navigazione principale"
          className="glass-panel pointer-events-auto flex items-center gap-2 rounded-full p-1.5 pl-4"
        >
          <Link
            href="/"
            className="flex items-center gap-2 pr-3 min-h-[44px] text-cream hover:text-candy-pink transition-colors rounded-full"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-bg-deep/70 text-candy-pink border border-white/15">
              <MoonIcon className="w-4 h-4" />
            </span>
            <span className="font-display font-semibold tracking-wide text-base">
              {siteTitle}
            </span>
          </Link>

          <div className="h-5 w-px bg-white/20" aria-hidden="true" />

          <Suspense fallback={<DesktopNavLinksFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </nav>
      </header>

      {/* Mobile: header statico con nome sito (mai smontato all'idratazione) + barra inferiore fluttuante */}
      <header
        className={`flex md:hidden items-center justify-center pt-5 pb-1 ${SITE_CONTAINER_CLASS}`}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-full text-cream"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-bg-deep/65 text-candy-pink border border-white/20">
            <MoonIcon className="w-4 h-4" />
          </span>
          <span className="font-display font-semibold text-lg tracking-wide">
            {siteTitle}
          </span>
          <StrawberryIcon className="w-4 h-4" />
        </Link>
      </header>

      <nav
        aria-label="Navigazione mobile"
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-16px)] rounded-full p-1.5 flex items-center gap-1.5 border border-white/28 shadow-2xl"
        style={{
          background:
            "linear-gradient(160deg, rgba(59, 36, 104, 0.86) 0%, rgba(30, 18, 54, 0.92) 100%)",
          backdropFilter: "blur(24px) saturate(150%)",
          WebkitBackdropFilter: "blur(24px) saturate(150%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 16px 36px -8px rgba(10, 4, 20, 0.78)",
        }}
      >
        <Suspense fallback={<MobileNavLinksFallback />}>
          <MobileNavLinks />
        </Suspense>
      </nav>
    </>
  );
}
