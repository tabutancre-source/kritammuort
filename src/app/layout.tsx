import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://kritammuort.vercel.app";
const allowIndexing = process.env.ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nuvole di Fragola — Galleria d'arte digitale",
    template: "%s · Nuvole di Fragola",
  },
  description:
    "Disegni digitali nati al crepuscolo con Krita: colori morbidi, lune gentili e piccoli mondi da esplorare.",
  robots: allowIndexing
    ? { index: true, follow: true }
    : {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false,
        },
      },
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: "Nuvole di Fragola",
    title: "Nuvole di Fragola — Galleria d'arte digitale",
    description:
      "Disegni digitali nati al crepuscolo con Krita: colori morbidi, lune gentili e piccoli mondi da esplorare.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1E1236",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col selection:bg-candy-pink selection:text-bg-deep">
        {children}
      </body>
    </html>
  );
}
