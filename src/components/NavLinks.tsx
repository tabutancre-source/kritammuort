"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GridIcon, SparkleIcon } from "./Icons";

export const NAV_ITEMS = [
  { href: "/", label: "Galleria", icon: GridIcon },
  { href: "/chi-sono", label: "Chi sono", icon: SparkleIcon },
] as const;

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/opera/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNavLinks() {
  const pathname = usePathname() ?? "/";

  return (
    <ul className="flex items-center gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 py-2 text-sm font-semibold transition-all ${
                active
                  ? "gel-button text-bg-deep font-bold"
                  : "text-cream hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MobileNavLinks() {
  const pathname = usePathname() ?? "/";

  return (
    <>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center justify-center gap-2 rounded-full min-h-[46px] min-w-[122px] px-4 py-2 text-sm font-semibold transition-all ${
              active
                ? "gel-button text-bg-deep font-bold"
                : "text-cream hover:bg-white/10"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </Link>
        );
      })}
    </>
  );
}
