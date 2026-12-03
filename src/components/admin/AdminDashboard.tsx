"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { logoutAdminAction, reorderArtworksAction } from "@/app/admin/actions";
import { MoonIcon, SparkleIcon, StrawberryIcon } from "@/components/Icons";
import type { Artwork, SiteSettings } from "@/lib/artwork-types";
import type { BlobStorageUsage } from "@/lib/blob-storage";
import { ArtworkRow } from "./ArtworkRow";
import { BlobStorageCard } from "./BlobStorageCard";
import { NewArtworkForm } from "./NewArtworkForm";
import { SiteSettingsForm } from "./SiteSettingsForm";

export function AdminDashboard({
  artworks,
  siteSettings,
  blobUsage,
}: {
  artworks: Artwork[];
  siteSettings: SiteSettings;
  blobUsage: BlobStorageUsage;
}) {
  const router = useRouter();
  const [showNewForm, setShowNewForm] = useState(artworks.length === 0);
  const [showSettingsForm, setShowSettingsForm] = useState(false);
  const [reorderError, setReorderError] = useState<string | null>(null);
  const [isReordering, startReorderTransition] = useTransition();

  const [optimisticArtworks, applyOptimisticOrder] = useOptimistic(
    artworks,
    (_current, nextOrder: Artwork[]) => nextOrder
  );

  const publishedCount = artworks.filter((a) => a.status === "published").length;
  const draftCount = artworks.length - publishedCount;

  const handleMove = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= optimisticArtworks.length) return;

    setReorderError(null);
    const nextList = [...optimisticArtworks];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(targetIndex, 0, moved);
    const orderedIds = nextList.map((item) => item.id);

    startReorderTransition(async () => {
      applyOptimisticOrder(nextList);
      const result = await reorderArtworksAction(orderedIds);
      if (!result.ok) {
        setReorderError(
          result.error ?? "Impossibile salvare il nuovo ordine."
        );
      }
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Barra superiore dello studio */}
      <header className="glass-panel rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-bg-deep/80 border border-white/20 flex items-center justify-center text-candy-pink shrink-0">
            <MoonIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-cream leading-tight">
              Il tuo studio
            </h1>
            <p className="text-sm text-cream/85 mt-0.5">
              {artworks.length === 0
                ? "Pronta per caricare il primo disegno"
                : `${publishedCount} ${publishedCount === 1 ? "pubblicata" : "pubblicate"} · ${draftCount} ${draftCount === 1 ? "bozza" : "bozze"}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="gel-button-primary min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            <SparkleIcon className="w-4 h-4" />
            <span>{showNewForm ? "Nascondi modulo" : "Nuova opera"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSettingsForm((prev) => !prev)}
            className="gel-button-glass min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <span>
              {showSettingsForm ? "Chiudi Chi sono" : "Identità e Chi sono"}
            </span>
          </button>

          <Link
            href="/"
            className="gel-button-glass min-h-[44px] inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold"
          >
            <StrawberryIcon className="w-4 h-4" />
            <span>Vedi galleria</span>
          </Link>

          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="min-h-[44px] rounded-full bg-bg-deep/75 border border-white/20 px-4 py-2.5 text-sm font-semibold text-cream hover:border-candy-pink transition-colors cursor-pointer"
            >
              Esci
            </button>
          </form>
        </div>
      </header>

      {/* Indicatore spazio Vercel Blob */}
      <BlobStorageCard usage={blobUsage} />

      {/* Sezione Identità e Chi sono */}
      {showSettingsForm && <SiteSettingsForm initialSettings={siteSettings} />}

      {/* Modulo caricamento nuova opera */}
      {showNewForm && (
        <NewArtworkForm
          onSuccess={() => setShowNewForm(false)}
          onCancel={artworks.length > 0 ? () => setShowNewForm(false) : undefined}
        />
      )}

      {/* Elenco opere */}
      <section aria-label="Le tue opere" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-display font-bold text-xl text-cream">
            Le tue opere ({artworks.length})
          </h2>
          {artworks.length > 1 && (
            <p className="text-xs text-moon">
              Usa le frecce ↑ ↓ per cambiare l&apos;ordine in galleria
            </p>
          )}
        </div>

        {reorderError && (
          <p
            role="alert"
            className="rounded-2xl bg-bg-deep/90 border border-strawberry/75 px-4 py-2.5 text-sm font-semibold text-cream"
          >
            {reorderError}
          </p>
        )}

        {optimisticArtworks.length === 0 ? (
          <div className="glass-panel rounded-[28px] p-8 text-center flex flex-col items-center gap-3">
            <p className="font-display font-semibold text-lg text-cream">
              Ancora nessun disegno caricato
            </p>
            <p className="text-sm text-cream/85 max-w-md leading-relaxed">
              Usa il modulo qui sopra per scegliere uno o più file PNG o JPG:
              potrai salvarli come bozza o pubblicarli subito nella galleria.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {optimisticArtworks.map((artwork, index) => (
              <ArtworkRow
                key={artwork.id}
                artwork={artwork}
                canMoveUp={index > 0}
                canMoveDown={index < optimisticArtworks.length - 1}
                isReordering={isReordering}
                onMoveUp={() => handleMove(index, -1)}
                onMoveDown={() => handleMove(index, 1)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
