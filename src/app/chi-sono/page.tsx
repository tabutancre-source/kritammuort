import type { Metadata } from "next";
import Image from "next/image";
import { GelButton } from "@/components/GelButton";
import { MoonIcon, SparkleIcon, StrawberryIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";
import { getSiteSettings } from "@/lib/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Chi sono",
    description: `Due parole su chi disegna dietro ${settings.siteTitle}: Krita, colori crepuscolari e illustrazioni fatte con calma.`,
  };
}

export default async function ChiSonoPage() {
  const settings = await getSiteSettings();
  const paragraphs = settings.aboutText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <PageShell siteTitle={settings.siteTitle}>
      <div className="max-w-4xl mx-auto">
        <article className="glass-panel rounded-[28px] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-7 sm:gap-9 items-center">
          {settings.aboutImageUrl && (
            <div className="md:col-span-5">
              <div
                className="overflow-hidden border border-white/25 shadow-xl mx-auto max-w-[320px]"
                style={{
                  borderRadius: "var(--radius-thumb)",
                  backgroundColor: "#4E2A7F",
                }}
              >
                <Image
                  src={settings.aboutImageUrl}
                  alt={`Immagine della sezione Chi sono di ${settings.siteTitle}`}
                  width={720}
                  height={720}
                  unoptimized
                  priority
                  className="w-full h-auto block"
                />
              </div>
            </div>
          )}

          <div
            className={`${
              settings.aboutImageUrl ? "md:col-span-7" : "md:col-span-12"
            } flex flex-col gap-4`}
          >
            <div className="inline-flex items-center gap-2 self-start rounded-full px-3.5 py-1 text-xs sm:text-sm font-semibold bg-bg-deep/60 text-candy-pink border border-white/20">
              <MoonIcon className="w-3.5 h-3.5" />
              <span>Dietro i pennelli</span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-4xl text-cream">
              Ciao, benvenuta o benvenuto qui
            </h1>

            <div className="space-y-4 text-cream/95 text-base sm:text-lg leading-relaxed">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-bg-deep/65 text-moon border border-white/15">
                <SparkleIcon className="w-3.5 h-3.5 text-candy-lilac" />
                Disegnato su Krita
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-bg-deep/65 text-moon border border-white/15">
                <StrawberryIcon className="w-3.5 h-3.5" />
                Colori al crepuscolo
              </span>
            </div>

            <div className="pt-3">
              <GelButton href="/">
                <span>Guarda i disegni</span>
                <StrawberryIcon className="w-4 h-4" />
              </GelButton>
            </div>
          </div>
        </article>
      </div>
    </PageShell>
  );
}
