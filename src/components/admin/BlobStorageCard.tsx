import type { BlobStorageUsage } from "@/lib/blob-storage";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function BlobStorageCard({ usage }: { usage: BlobStorageUsage }) {
  if (!usage.configured) {
    return null;
  }

  const isCritical = usage.percent >= 90;
  const isWarning = usage.percent >= 70 && !isCritical;

  return (
    <section
      aria-label="Spazio immagini usato"
      className={`glass-panel rounded-[24px] p-4 sm:p-5 flex flex-col gap-3 ${
        isCritical
          ? "border-strawberry/80"
          : isWarning
            ? "border-candy-peach/70"
            : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display font-bold text-base sm:text-lg text-cream">
            Spazio immagini
          </h2>
          {usage.available && (
            <span className="rounded-full bg-bg-deep/80 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-moon tabular-nums">
              {usage.fileCount} file
            </span>
          )}
        </div>

        {usage.available ? (
          <p className="text-sm font-semibold text-cream tabular-nums">
            {formatBytes(usage.totalBytes)} / 1 GB indicativi ({usage.percent}%)
          </p>
        ) : (
          <p className="text-sm text-moon">
            Controllo spazio momentaneamente non disponibile
          </p>
        )}
      </div>

      {usage.available && (
        <>
          <div
            role="progressbar"
            aria-valuenow={Math.round(usage.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Percentuale spazio immagini usato"
            className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCritical
                  ? "bg-strawberry"
                  : isWarning
                    ? "bg-candy-peach"
                    : "bg-gradient-to-r from-candy-pink to-candy-lilac"
              }`}
              style={{ width: `${Math.min(100, Math.max(usage.totalBytes > 0 ? 2 : 0, usage.percent))}%` }}
            />
          </div>

          {isCritical && (
            <p
              role="alert"
              className="rounded-2xl bg-bg-deep/90 border border-strawberry/75 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-cream"
            >
              Attenzione: spazio quasi esaurito ({usage.percent}%). Elimina
              eventuali bozze inutili e controlla la soglia esatta nella
              dashboard Vercel.
            </p>
          )}

          {isWarning && (
            <p className="rounded-2xl bg-bg-deep/80 border border-candy-peach/60 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-cream">
              Promemoria: hai superato il 70% dello spazio indicativo gratuito.
              Controlla di tanto in tanto i limiti nella dashboard Vercel.
            </p>
          )}

          {!isCritical && !isWarning && (
            <p className="text-xs text-moon">
              Soglia indicativa del piano gratuito (verifica sempre i limiti
              esatti nella dashboard Vercel).
            </p>
          )}
        </>
      )}
    </section>
  );
}
