export type ArtworkStatus = "draft" | "published";

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  description?: string;
  altText: string;
  tags: string[];
  madeOn?: string;
  status: ArtworkStatus;
  thumbUrl: string;
  displayUrl: string;
  ogUrl?: string;
  blurTint: string;
  width: number;
  height: number;
  sortOrder: number;
  isMock?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  siteTitle: string;
  tagline: string;
  aboutText: string;
  aboutImageUrl?: string;
}

export function formatItalianDate(isoDate?: string): string | null {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
