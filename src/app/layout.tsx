import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { getSiteUrl, SITE_CONFIG } from "@/lib/site";
import { getSiteSettings } from "@/lib/site-settings";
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

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const fullTitle = `${settings.siteTitle} — ${SITE_CONFIG.category}`;

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: fullTitle,
      template: `%s · ${settings.siteTitle}`,
    },
    description: settings.tagline || SITE_CONFIG.description,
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
      siteName: settings.siteTitle,
      title: fullTitle,
      description: settings.tagline || SITE_CONFIG.description,
    },
  };
}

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
