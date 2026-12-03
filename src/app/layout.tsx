import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { getSiteUrl, SITE_CONFIG } from "@/lib/site";
import { SpeedInsights } from "@vercel/speed-insights/next";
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

const allowIndexing = process.env.ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_CONFIG.fullTitle,
    template: `%s · ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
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
    siteName: SITE_CONFIG.name,
    title: SITE_CONFIG.fullTitle,
    description: SITE_CONFIG.description,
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
        <SpeedInsights />
      </body>
    </html>
  );
}
