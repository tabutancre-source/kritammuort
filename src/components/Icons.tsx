import type { SVGProps } from "react";

export function HeartIcon({
  filled = false,
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement> & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 1.5 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 20.4C12 20.4 4 15.1 4 9.2C4 6.4 6.2 4.2 8.9 4.2C10.5 4.2 11.9 5 12 6.2C12.1 5 13.5 4.2 15.1 4.2C17.8 4.2 20 6.4 20 9.2C20 15.1 12 20.4 12 20.4Z" />
    </svg>
  );
}

export function StrawberryIcon({
  className = "w-4 h-4",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 6.5C7.5 6.5 5.5 11.2 6.8 15.5C8 19.2 10.4 21 12 21C13.6 21 16 19.2 17.2 15.5C18.5 11.2 16.5 6.5 12 6.5Z"
        fill="#FF4D6D"
      />
      <path
        d="M8.5 6.5C9.8 4.5 12 4.2 12 4.2C12 4.2 14.2 4.5 15.5 6.5C13.8 7.4 10.2 7.4 8.5 6.5Z"
        fill="#C9A7FF"
      />
      <circle cx="10.2" cy="11.5" r="0.9" fill="#FFF3F8" />
      <circle cx="13.8" cy="12" r="0.9" fill="#FFF3F8" />
      <circle cx="12" cy="15.5" r="0.9" fill="#FFF3F8" />
    </svg>
  );
}

export function MoonIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M19.8 14.7A8.2 8.2 0 0 1 9.3 4.2a.75.75 0 0 0-.94-.92 9.5 9.5 0 1 0 12.36 12.36.75.75 0 0 0-.92-.94Z" />
    </svg>
  );
}

export function BatIcon({
  className = "w-6 h-4",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 36 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M18 6.5C15.8 3.2 9.2 2.5 2 8.8C6.2 8.6 8.8 10.2 10.4 12.4C12.8 10.5 15.3 11.1 18 13.5C20.7 11.1 23.2 10.5 25.6 12.4C27.2 10.2 29.8 8.6 34 8.8C26.8 2.5 20.2 3.2 18 6.5Z" />
    </svg>
  );
}

export function SparkleIcon({
  className = "w-4 h-4",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8L12 2.5Z" />
    </svg>
  );
}

export function ShareIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}

export function CheckIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function ArrowLeftIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

export function ArrowRightIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export function GridIcon({
  className = "w-5 h-5",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </svg>
  );
}
