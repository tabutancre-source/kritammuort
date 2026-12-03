"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createArtworkAction } from "@/app/admin/actions";
import type { ArtworkStatus } from "@/lib/artwork-types";
import {
  processArtworkImageInBrowser,
  validateInputImageFile,
  type ProcessedArtworkImages,
} from "@/lib/image-pipeline";

interface NewArtworkFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function NewArtworkForm({ onSuccess, onCancel }: NewArtworkFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [madeOn, setMadeOn] = useState("");
  const [altText, setAltText] = useState("");
  const [status, setStatus] = useState<ArtworkStatus>("draft");

  const [isWorking, setIsWorking] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastStats, setLastStats] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (file: File | null) => {
    setError(null);
    setLastStats(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!file) {
      setSelectedFile(null);
      return;
    }

    try {
      validateInputImageFile(file);
    } catch (err) {
      setSelectedFile(null);
      setError(
        err instanceof Error
          ? err.message
          : "File non valido. Scegli un PNG o JPG."
      );
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    if (!title.trim()) {
      const baseName = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim();
      if (baseName) {
        setTitle(baseName.charAt(0).toUpperCase() + baseName.slice(1));
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!selectedFile) {
      setError("Scegli prima un disegno (PNG o JPG) da caricare.");
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Scrivi un titolo per il disegno.");
      return;
    }

    setIsWorking(true);
    setProgressPercent(12);
    setProgressLabel("Sto preparando il tuo disegno…");

    try {
      const processed: ProcessedArtworkImages =
        await processArtworkImageInBrowser(selectedFile);

      setLastStats(
        `Miniatura ${formatKb(processed.thumb.size)} (${processed.thumb.ext.toUpperCase()}) · Galleria ${formatKb(processed.display.size)} (${processed.display.ext.toUpperCase()}) · Anteprima social ${formatKb(processed.og.size)} (JPG)`
      );

      const artworkId = crypto.randomUUID();
      setProgressPercent(38);
      setProgressLabel("Sto caricando le tre versioni ottimizzate…");

      const [thumbBlob, displayBlob, ogBlob] = await Promise.all([
        upload(
          `artworks/${artworkId}/thumb.${processed.thumb.ext}`,
          processed.thumb.blob,
          {
            access: "public",
            handleUploadUrl: "/api/admin/blob-upload",
            contentType: processed.thumb.mimeType,
          }
        ),
        upload(
          `artworks/${artworkId}/display.${processed.display.ext}`,
          processed.display.blob,
          {
            access: "public",
            handleUploadUrl: "/api/admin/blob-upload",
            contentType: processed.display.mimeType,
          }
        ),
        upload(`artworks/${artworkId}/og.jpg`, processed.og.blob, {
          access: "public",
          handleUploadUrl: "/api/admin/blob-upload",
          contentType: "image/jpeg",
        }),
      ]);

      setProgressPercent(82);
      setProgressLabel("Sto salvando nella galleria…");

      const result = await createArtworkAction({
        id: artworkId,
        title: cleanTitle,
        description,
        altText,
        tagsInput,
        madeOn,
        status,
        thumbUrl: thumbBlob.url,
        displayUrl: displayBlob.url,
        ogUrl: ogBlob.url,
        blurTint: processed.blurTint,
        width: processed.width,
        height: processed.height,
      });

      if (!result.ok) {
        setError(
          result.error ?? "Non sono riuscito a salvare l'opera. Riprova."
        );
        setIsWorking(false);
        setProgressPercent(0);
        setProgressLabel("");
        return;
      }

      setProgressPercent(100);
      setProgressLabel("Fatto! Disegno salvato.");

      // Reset form
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setTitle("");
      setDescription("");
      setTagsInput("");
      setMadeOn("");
      setAltText("");
      setStatus("draft");

      router.refresh();
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Qualcosa è andato storto durante il caricamento. Riprova."
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-[28px] p-5 sm:p-7 flex flex-col gap-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-cream">
            Nuova opera
          </h2>
          <p className="text-sm text-cream/85 mt-0.5">
            Carica un PNG o JPG: le versioni leggere vengono create direttamente
            nel browser.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isWorking}
            className="gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            Chiudi
          </button>
        )}
      </div>

      {/* Selezione immagine */}
      <div className="flex flex-col gap-3">
        <label
          htmlFor="artwork-file"
          className="text-sm font-semibold text-cream"
        >
          Immagine (PNG o JPG, fino a 60 MB)
        </label>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <input
            ref={fileInputRef}
            id="artwork-file"
            type="file"
            accept="image/png,image/jpeg"
            disabled={isWorking}
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-cream file:mr-4 file:min-h-[44px] file:rounded-full file:border-0 file:bg-candy-pink file:px-5 file:py-2.5 file:text-sm file:font-bold file:text-bg-deep file:cursor-pointer hover:file:brightness-105 cursor-pointer disabled:opacity-50"
          />
        </div>

        {previewUrl && (
          <div className="mt-1 flex items-center gap-4 rounded-2xl bg-bg-deep/70 border border-white/15 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Anteprima del disegno selezionato"
              className="w-20 h-20 object-cover rounded-xl bg-bg-deep shrink-0"
            />
            <div className="min-w-0 text-xs sm:text-sm text-cream/90 space-y-1">
              <p className="font-semibold truncate">{selectedFile?.name}</p>
              {selectedFile && (
                <p className="text-moon">
                  Originale sul dispositivo: {formatKb(selectedFile.size)}
                </p>
              )}
              {lastStats && <p className="text-candy-lilac">{lastStats}</p>}
            </div>
          </div>
        )}
      </div>

      {/* Metadati */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="artwork-title"
            className="text-sm font-semibold text-cream"
          >
            Titolo *
          </label>
          <input
            id="artwork-title"
            type="text"
            required
            maxLength={140}
            value={title}
            disabled={isWorking}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Es. Fragola di Mezzaluna"
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="artwork-description"
            className="text-sm font-semibold text-cream"
          >
            Descrizione (facoltativa)
          </label>
          <textarea
            id="artwork-description"
            rows={3}
            maxLength={2000}
            value={description}
            disabled={isWorking}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Racconta com'è nato questo disegno, se ti va…"
            className="w-full rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-3 text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="artwork-tags"
            className="text-sm font-semibold text-cream"
          >
            Tag (separati da virgola)
          </label>
          <input
            id="artwork-tags"
            type="text"
            value={tagsInput}
            disabled={isWorking}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="luna, fragole, crepuscolo"
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="artwork-made-on"
            className="text-sm font-semibold text-cream"
          >
            Data del disegno (facoltativa)
          </label>
          <input
            id="artwork-made-on"
            type="date"
            value={madeOn}
            disabled={isWorking}
            onChange={(e) => setMadeOn(e.target.value)}
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="artwork-alt"
            className="text-sm font-semibold text-cream"
          >
            Testo alternativo (per chi usa screen reader)
          </label>
          <input
            id="artwork-alt"
            type="text"
            maxLength={400}
            value={altText}
            disabled={isWorking}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Se lo lasci vuoto useremo automaticamente il titolo"
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream placeholder:text-moon/70 focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>
      </div>

      {/* Visibilità iniziale (default più restrittivo: bozza) */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold text-cream mb-1">
          Come vuoi salvarla?
        </legend>
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex items-center gap-2.5 min-h-[44px] rounded-full bg-bg-deep/75 border border-white/20 px-4 py-2 text-sm font-semibold text-cream cursor-pointer">
            <input
              type="radio"
              name="artwork-status"
              value="draft"
              checked={status === "draft"}
              disabled={isWorking}
              onChange={() => setStatus("draft")}
              className="accent-candy-pink w-4 h-4"
            />
            <span>Salva come bozza (solo tu la vedi)</span>
          </label>

          <label className="inline-flex items-center gap-2.5 min-h-[44px] rounded-full bg-bg-deep/75 border border-white/20 px-4 py-2 text-sm font-semibold text-cream cursor-pointer">
            <input
              type="radio"
              name="artwork-status"
              value="published"
              checked={status === "published"}
              disabled={isWorking}
              onChange={() => setStatus("published")}
              className="accent-candy-pink w-4 h-4"
            />
            <span>Pubblica subito in galleria</span>
          </label>
        </div>
      </fieldset>

      {/* Barra di avanzamento */}
      {isWorking && (
        <div
          aria-live="polite"
          className="rounded-2xl bg-bg-deep/80 border border-white/20 p-4 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between text-sm font-semibold text-cream">
            <span>{progressLabel}</span>
            <span className="tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-candy-pink to-candy-lilac transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-bg-deep/90 border border-strawberry/75 px-4 py-3 text-sm font-semibold text-cream"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={isWorking || !selectedFile}
          className="gel-button-primary min-h-[48px] rounded-full px-6 py-3 text-base font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isWorking
            ? "Caricamento in corso…"
            : status === "published"
              ? "Carica e pubblica"
              : "Carica come bozza"}
        </button>
      </div>
    </form>
  );
}
