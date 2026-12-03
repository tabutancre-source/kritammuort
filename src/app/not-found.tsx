import { GelButton } from "@/components/GelButton";
import { BatIcon, StrawberryIcon } from "@/components/Icons";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="max-w-lg mx-auto my-8 sm:my-14 glass-panel rounded-[28px] p-7 sm:p-10 text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-bg-deep/75 border border-white/20 flex items-center justify-center text-candy-lilac">
          <BatIcon className="w-9 h-6" />
        </div>

        <p className="rounded-full bg-bg-deep/75 border border-white/20 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-candy-pink">
          Errore 404
        </p>

        <h1 className="font-display font-bold text-2xl sm:text-3xl text-cream">
          Questa nuvola si è spostata…
        </h1>

        <p className="text-cream/90 text-base leading-relaxed">
          La pagina o il disegno che stavi cercando non è qui, ma nella galleria
          c&apos;è sempre una luce accesa ad aspettarti.
        </p>

        <div className="pt-2">
          <GelButton href="/">
            <span>Torna alla galleria</span>
            <StrawberryIcon className="w-4 h-4" />
          </GelButton>
        </div>
      </section>
    </PageShell>
  );
}
