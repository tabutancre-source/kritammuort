import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type GelVariant = "gel" | "glass";

interface BaseProps {
  variant?: GelVariant;
  className?: string;
  children: ReactNode;
}

type ButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

interface LinkProps extends BaseProps {
  href: string;
  ariaLabel?: string;
}

export function GelButton(props: ButtonProps | LinkProps) {
  const { variant = "gel", className = "", children } = props;
  const variantClass = variant === "gel" ? "gel-button font-bold" : "gel-button-glass font-semibold";
  const sharedClass = `inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] px-5 py-2.5 text-sm sm:text-base cursor-pointer select-none ${variantClass} ${className}`;

  if ("href" in props && props.href !== undefined) {
    return (
      <Link href={props.href} aria-label={props.ariaLabel} className={sharedClass}>
        {children}
      </Link>
    );
  }

  const { variant: _v, className: _c, children: _ch, ...buttonRest } = props;
  void _v;
  void _c;
  void _ch;

  return (
    <button type="button" className={sharedClass} {...buttonRest}>
      {children}
    </button>
  );
}
