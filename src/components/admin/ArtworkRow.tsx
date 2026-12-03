"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteArtworkAction,
  toggleArtworkStatusAction,
  updateArtworkAction,
} from "@/app/admin/actions";
import { formatItalianDate, type Artwork } from "@/lib/artwork-types";

interface ArtworkRowProps {
  artwork: Artwork;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  isReordering?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function ArtworkRow({
  artwork,
  canMoveUp = false,
  canMoveDown = false,
  isReordering = false,
  onMoveUp,
  onMoveDown,
}: ArtworkRowProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [title, setTitle] = useState(artwork.title);
  const [description, setDescription] = useState(artwork.description ?? "");
  const [tagsInput, setTagsInput] = useState(artwork.tags.join(", "));
  const [madeOn, setMadeOn] = useState(artwork.madeOn ?? "");
  const [altText, setAltText] = useState(artwork.altText);

  const isPublished = artwork.status === "published";
  const formattedDate = formatItalianDate(artwork.madeOn);

  const handleToggleStatus = () => {
    setError(null);
    setFeedback(null);
    const nextStatus = isPublished ? "draft" : "published";

    startTransition(async () => {
      const result = await toggleArtworkStatusAction(artwork.id, nextStatus);
      if (!result.ok) {
        setError(result.error ?? "Errore durante il cambio di stato.");
        return;
      }
      setFeedback(
        nextStatus === "published"
          ? "Pubblicata in galleria!"
          : "Spostata tra le bozze."
      );
      router.refresh();
    });
  };

  const handleSaveEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFeedback(null);

    startTransition(async () => {
      const result = await updateArtworkAction({
        id: artwork.id,
        title,
        description,
        tagsInput,
        madeOn,
        altText,
      });

      if (!result.ok) {
        setError(result.error ?? "Errore durante il salvataggio.");
        return;
      }

      setIsEditing(false);
      setFeedback("Modifiche salvate!");
      router.refresh();
    });
  };

  const handleDelete = () => {
    setError(null);
    setFeedback(null);

    startTransition(async () => {
      const result = await deleteArtworkAction(artwork.id);
      if (!result.ok) {
        setError(result.error ?? "Impossibile eliminare l'opera.");
        setConfirmingDelete(false);
        return;
      }
      router.refresh();
    });
  };

  return (
    <article className="glass-panel rounded-[24px] p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div
          className="relative w-24 h-24 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border border-white/15"
          style={{ backgroundColor: artwork.blurTint }}
        >
          <Image
            src={artwork.thumbUrl}
            alt={artwork.altText}
            width={160}
            height={160}
            unoptimized
            className="w-full h-full object-cover block"
          />
        </div>

        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-bold text-lg sm:text-xl text-cream break-words">
              {artwork.title}
            </h3>

            <span
              className={
                isPublished
                  ? "inline-flex items-center rounded-full bg-candy-pink px-3 py-0.5 text-xs font-bold text-bg-deep"
                  : "inline-flex items-center rounded-full bg-bg-deep/85 border border-white/25 px-3 py-0.5 text-xs font-semibold text-cream"
              }
            >
              {isPublished ? "Pubblicata" : "Bozza"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-cream/85">
            {formattedDate && <span>Disegnato il {formattedDate}</span>}
            <span className="text-moon">
              {artwork.width}×{artwork.height} px
            </span>
            {isPublished && (
              <Link
                href={`/opera/${artwork.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-candy-pink/70 underline-offset-2 text-cream hover:text-candy-pink transition-colors"
              >
                Apri pagina pubblica ↗
              </Link>
            )}
          </div>

          {artwork.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {artwork.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-bg-deep/75 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-candy-lilac"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onMoveUp && onMoveDown && (
            <div className="inline-flex items-center gap-1.5 mr-1">
              <button
                type="button"
                disabled={isPending || isReordering || !canMoveUp}
                onClick={onMoveUp}
                aria-label={`Sposta "${artwork.title}" più in alto`}
                title="Sposta su"
                className="gel-button-glass min-h-[44px] min-w-[44px] rounded-full px-3 py-2 text-sm font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={isPending || isReordering || !canMoveDown}
                onClick={onMoveDown}
                aria-label={`Sposta "${artwork.title}" più in basso`}
                title="Sposta giù"
                className="gel-button-glass min-h-[44px] min-w-[44px] rounded-full px-3 py-2 text-sm font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
              >
                ↓
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={isPending}
            onClick={handleToggleStatus}
            className={
              isPublished
                ? "gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
                : "gel-button-primary min-h-[44px] rounded-full px-4 py-2 text-sm font-bold cursor-pointer disabled:opacity-50"
            }
          >
            {isPublished ? "Metti in bozza" : "Pubblica"}
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setIsEditing((v) => !v);
              setConfirmingDelete(false);
              setError(null);
            }}
            className="gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            {isEditing ? "Annulla modifica" : "Modifica"}
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setConfirmingDelete((v) => !v);
              setIsEditing(false);
              setError(null);
            }}
            className="min-h-[44px] rounded-full bg-bg-deep/80 border border-strawberry/60 px-4 py-2 text-sm font-semibold text-cream hover:bg-strawberry hover:text-bg-deep transition-colors cursor-pointer disabled:opacity-50"
          >
            Elimina
          </button>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className="rounded-2xl bg-bg-deep/75 border border-candy-pink/40 px-4 py-2.5 text-sm font-semibold text-cream"
        >
          {feedback}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-bg-deep/90 border border-strawberry/75 px-4 py-2.5 text-sm font-semibold text-cream"
        >
          {error}
        </p>
      )}

      {/* Conferma eliminazione inline (2 step, accessibile su mobile) */}
      {confirmingDelete && (
        <div className="rounded-2xl bg-bg-deep/85 border border-strawberry/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-cream leading-relaxed">
            Sicura di voler eliminare <strong>{artwork.title}</strong>? Verranno
            cancellate anche le immagini caricate e l&apos;azione non si può
            annullare.
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="min-h-[44px] rounded-full bg-strawberry px-5 py-2 text-sm font-bold text-bg-deep cursor-pointer hover:brightness-105 disabled:opacity-50"
            >
              {isPending ? "Elimino…" : "Sì, elimina"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setConfirmingDelete(false)}
              className="gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              Annulla
            </button>
          </div>
        </div>
      )}

      {/* Form di modifica metadati (senza toccare slug o immagini) */}
      {isEditing && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-2xl bg-bg-deep/70 border border-white/15 p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-moon">
            <span>Modifica i dettagli dell&apos;opera</span>
            <span className="font-mono">
              Indirizzo invariato: /opera/{artwork.slug}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor={`edit-title-${artwork.id}`}
                className="text-xs sm:text-sm font-semibold text-cream"
              >
                Titolo *
              </label>
              <input
                id={`edit-title-${artwork.id}`}
                type="text"
                required
                maxLength={140}
                value={title}
                disabled={isPending}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm sm:text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor={`edit-desc-${artwork.id}`}
                className="text-xs sm:text-sm font-semibold text-cream"
              >
                Descrizione
              </label>
              <textarea
                id={`edit-desc-${artwork.id}`}
                rows={3}
                maxLength={2000}
                value={description}
                disabled={isPending}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm sm:text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`edit-tags-${artwork.id}`}
                className="text-xs sm:text-sm font-semibold text-cream"
              >
                Tag (separati da virgola)
              </label>
              <input
                id={`edit-tags-${artwork.id}`}
                type="text"
                value={tagsInput}
                disabled={isPending}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm sm:text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor={`edit-date-${artwork.id}`}
                className="text-xs sm:text-sm font-semibold text-cream"
              >
                Data del disegno
              </label>
              <input
                id={`edit-date-${artwork.id}`}
                type="date"
                value={madeOn}
                disabled={isPending}
                onChange={(e) => setMadeOn(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm sm:text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label
                htmlFor={`edit-alt-${artwork.id}`}
                className="text-xs sm:text-sm font-semibold text-cream"
              >
                Testo alternativo (accessibilità)
              </label>
              <input
                id={`edit-alt-${artwork.id}`}
                type="text"
                maxLength={400}
                value={altText}
                disabled={isPending}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Se lo lasci vuoto useremo il titolo"
                className="w-full min-h-[44px] rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm sm:text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={isPending}
              className="gel-button-primary min-h-[44px] rounded-full px-5 py-2 text-sm font-bold cursor-pointer disabled:opacity-50"
            >
              {isPending ? "Salvataggio…" : "Salva modifiche"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setIsEditing(false)}
              className="gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              Annulla
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
