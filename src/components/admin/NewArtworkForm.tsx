"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createArtworkAction } from "@/app/admin/actions";
import { SparkleIcon } from "@/components/Icons";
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

interface QueuedArtworkFile {
  localId: string;
  file: File;
  previewUrl: string;
  title: string;
  itemStatus: "pending" | "uploading" | "done" | "error";
  errorMessage?: string;
}

function formatKb(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function cleanTitleFromFilename(filename: string): string {
  const baseName = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!baseName) return "Nuovo disegno";
  return baseName.charAt(0).toUpperCase() + baseName.slice(1);
}

export function NewArtworkForm({ onSuccess, onCancel }: NewArtworkFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const queueRef = useRef<QueuedArtworkFile[]>([]);

  const [queue, setQueue] = useState<QueuedArtworkFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Metadati per caricamento singolo (1 file)
  const [singleTitle, setSingleTitle] = useState("");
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
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const clearQueue = () => {
    for (const item of queue) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setQueue([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFilesSelected = (fileList: FileList | File[] | null) => {
    setError(null);
    setLastStats(null);

    if (!fileList || fileList.length === 0) {
      return;
    }

    const incoming = Array.from(fileList);
    const nextItems: QueuedArtworkFile[] = [];
    const rejectedMessages: string[] = [];

    for (const file of incoming) {
      try {
        validateInputImageFile(file);
        nextItems.push({
          localId: crypto.randomUUID(),
          file,
          previewUrl: URL.createObjectURL(file),
          title: cleanTitleFromFilename(file.name),
          itemStatus: "pending",
        });
      } catch (err) {
        rejectedMessages.push(
          `${file.name}: ${
            err instanceof Error ? err.message : "file non valido"
          }`
        );
      }
    }

    if (rejectedMessages.length > 0) {
      setError(rejectedMessages.join(" · "));
    }

    if (nextItems.length === 0) {
      return;
    }

    // Sostituisce la selezione precedente liberando le vecchie anteprime
    for (const old of queue) {
      URL.revokeObjectURL(old.previewUrl);
    }

    setQueue(nextItems);

    if (nextItems.length === 1) {
      setSingleTitle(nextItems[0].title);
    }
  };

  const handleRemoveQueuedItem = (localId: string) => {
    const target = queue.find((item) => item.localId === localId);
    if (target) {
      URL.revokeObjectURL(target.previewUrl);
    }
    const next = queue.filter((item) => item.localId !== localId);
    setQueue(next);
    if (next.length === 1) {
      setSingleTitle(next[0].title);
    }
  };

  const handleUpdateQueuedTitle = (localId: string, nextTitle: string) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, title: nextTitle } : item
      )
    );
  };

  async function processAndSaveSingle(params: {
    file: File;
    title: string;
    description?: string;
    altText?: string;
    tagsInput?: string;
    madeOn?: string;
    status: ArtworkStatus;
  }): Promise<ProcessedArtworkImages> {
    const processed = await processArtworkImageInBrowser(params.file);
    const artworkId = crypto.randomUUID();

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

    const result = await createArtworkAction({
      id: artworkId,
      title: params.title,
      description: params.description,
      altText: params.altText,
      tagsInput: params.tagsInput,
      madeOn: params.madeOn,
      status: params.status,
      thumbUrl: thumbBlob.url,
      displayUrl: displayBlob.url,
      ogUrl: ogBlob.url,
      blurTint: processed.blurTint,
      width: processed.width,
      height: processed.height,
    });

    if (!result.ok) {
      throw new Error(
        result.error ?? "Non sono riuscito a salvare l'opera. Riprova."
      );
    }

    return processed;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (queue.length === 0) {
      setError("Scegli prima almeno un disegno (PNG o JPG) da caricare.");
      return;
    }

    const isSingle = queue.length === 1;

    if (isSingle) {
      const cleanTitle = singleTitle.trim();
      if (!cleanTitle) {
        setError("Scrivi un titolo per il disegno.");
        return;
      }

      setIsWorking(true);
      setProgressPercent(15);
      setProgressLabel("Sto preparando il tuo disegno…");

      try {
        const processed = await processAndSaveSingle({
          file: queue[0].file,
          title: cleanTitle,
          description,
          altText,
          tagsInput,
          madeOn,
          status,
        });

        setLastStats(
          `Miniatura ${formatKb(processed.thumb.size)} (${processed.thumb.ext.toUpperCase()}) · Galleria ${formatKb(processed.display.size)} (${processed.display.ext.toUpperCase()}) · Anteprima social ${formatKb(processed.og.size)} (JPG)`
        );
        setProgressPercent(100);
        setProgressLabel("Fatto! Disegno salvato.");

        clearQueue();
        setSingleTitle("");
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
      return;
    }

    // Caricamento multiplo sequenziale (uno alla volta per non saturare la memoria mobile)
    for (const item of queue) {
      if (!item.title.trim()) {
        setError("Ogni disegno nella coda deve avere un titolo.");
        return;
      }
    }

    setIsWorking(true);
    let successCount = 0;
    let firstError: string | null = null;
    const total = queue.length;

    for (let index = 0; index < total; index += 1) {
      const item = queue[index];
      setProgressLabel(`Carico ${index + 1} di ${total}: ${item.title.trim()}…`);
      setProgressPercent(Math.round(((index + 0.25) / total) * 100));

      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId ? { ...q, itemStatus: "uploading" } : q
        )
      );

      try {
        await processAndSaveSingle({
          file: item.file,
          title: item.title.trim(),
          status,
        });
        successCount += 1;
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId ? { ...q, itemStatus: "done" } : q
          )
        );
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Errore durante il caricamento.";
        if (!firstError) firstError = `${item.title.trim()}: ${msg}`;
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? { ...q, itemStatus: "error", errorMessage: msg }
              : q
          )
        );
      }

      setProgressPercent(Math.round(((index + 1) / total) * 100));
    }

    setIsWorking(false);
    router.refresh();

    if (successCount === total) {
      setProgressLabel(`Fatto! Caricati tutti i ${total} disegni.`);
      clearQueue();
      setStatus("draft");
      onSuccess?.();
    } else {
      setError(
        firstError ??
          `Caricati ${successCount} disegni su ${total}. Controlla quelli con errore.`
      );
    }
  };

  const isSingle = queue.length === 1;
  const isMultiple = queue.length > 1;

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
            Scegli uno o più file PNG/JPG: li preparo e carico uno alla volta,
            così il telefono non si appesantisce.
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

      {/* Dropzone & selettore in italiano */}
      <div className="flex flex-col gap-3">
        <input
          ref={fileInputRef}
          id="artwork-file"
          type="file"
          multiple
          accept="image/png,image/jpeg"
          disabled={isWorking}
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="sr-only"
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isWorking) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (!isWorking) {
              handleFilesSelected(e.dataTransfer.files);
            }
          }}
          className={`rounded-[24px] border-2 border-dashed p-5 sm:p-6 text-center flex flex-col items-center gap-3 transition-colors ${
            isDragging
              ? "border-candy-pink bg-candy-pink/10"
              : "border-white/25 bg-bg-deep/55"
          }`}
        >
          <p className="text-sm sm:text-base font-semibold text-cream">
            {queue.length === 0
              ? "Trascina qui i tuoi disegni oppure toccali dal dispositivo"
              : queue.length === 1
                ? `1 disegno selezionato: ${queue[0].file.name}`
                : `${queue.length} disegni selezionati`}
          </p>
          <p className="text-xs text-moon">
            Formati ammessi: PNG o JPG (fino a 60 MB per file)
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <label
              htmlFor="artwork-file"
              className="gel-button min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              <SparkleIcon className="w-4 h-4" />
              <span>
                {queue.length === 0
                  ? "Scegli uno o più disegni"
                  : "Cambia selezione"}
              </span>
            </label>

            {queue.length > 0 && !isWorking && (
              <button
                type="button"
                onClick={clearQueue}
                className="gel-button-glass min-h-[44px] rounded-full px-4 py-2 text-sm font-semibold cursor-pointer"
              >
                Svuota
              </button>
            )}
          </div>
        </div>

        {/* Anteprima singola */}
        {isSingle && (
          <div className="mt-1 flex items-center gap-4 rounded-2xl bg-bg-deep/70 border border-white/15 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={queue[0].previewUrl}
              alt="Anteprima del disegno selezionato"
              className="w-20 h-20 object-cover rounded-xl bg-bg-deep shrink-0"
            />
            <div className="min-w-0 text-xs sm:text-sm text-cream/90 space-y-1">
              <p className="font-semibold truncate">{queue[0].file.name}</p>
              <p className="text-moon">
                Originale sul dispositivo: {formatKb(queue[0].file.size)}
              </p>
              {lastStats && <p className="text-candy-lilac">{lastStats}</p>}
            </div>
          </div>
        )}

        {/* Coda multipla con titoli modificabili */}
        {isMultiple && (
          <div className="flex flex-col gap-2.5">
            <p className="text-xs sm:text-sm font-semibold text-cream">
              Controlla o modifica i titoli prima di caricare (descrizione e tag
              potrai aggiungerli poi da &ldquo;Modifica&rdquo;):
            </p>
            <div className="flex flex-col gap-2.5">
              {queue.map((item, idx) => (
                <div
                  key={item.localId}
                  className="rounded-2xl bg-bg-deep/75 border border-white/15 p-3 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-center gap-3 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.previewUrl}
                      alt={`Anteprima ${item.title}`}
                      className="w-14 h-14 object-cover rounded-xl bg-bg-deep shrink-0"
                    />
                    <span className="text-xs font-semibold text-moon tabular-nums sm:hidden">
                      #{idx + 1} · {formatKb(item.file.size)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <label
                      htmlFor={`queue-title-${item.localId}`}
                      className="sr-only"
                    >
                      Titolo per {item.file.name}
                    </label>
                    <input
                      id={`queue-title-${item.localId}`}
                      type="text"
                      required
                      maxLength={140}
                      value={item.title}
                      disabled={isWorking || item.itemStatus === "done"}
                      onChange={(e) =>
                        handleUpdateQueuedTitle(item.localId, e.target.value)
                      }
                      className="w-full min-h-[44px] rounded-xl bg-bg-deep/85 border border-white/25 px-3.5 py-2 text-sm text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
                    />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-moon">
                      <span className="hidden sm:inline truncate max-w-[220px]">
                        {item.file.name} ({formatKb(item.file.size)})
                      </span>
                      {item.itemStatus === "uploading" && (
                        <span className="text-candy-pink font-semibold">
                          Caricamento…
                        </span>
                      )}
                      {item.itemStatus === "done" && (
                        <span className="text-candy-lilac font-semibold">
                          Salvata ✓
                        </span>
                      )}
                      {item.itemStatus === "error" && (
                        <span className="text-strawberry font-semibold">
                          {item.errorMessage ?? "Errore"}
                        </span>
                      )}
                    </div>
                  </div>

                  {!isWorking && item.itemStatus !== "done" && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQueuedItem(item.localId)}
                      className="min-h-[44px] self-start sm:self-center rounded-full bg-bg-deep/80 border border-white/20 px-3.5 py-2 text-xs font-semibold text-cream hover:border-strawberry cursor-pointer shrink-0"
                    >
                      Togli
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Metadati completi quando c'è un solo file */}
      {isSingle && (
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
              value={singleTitle}
              disabled={isWorking}
              onChange={(e) => setSingleTitle(e.target.value)}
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
      )}

      {/* Visibilità iniziale (default più restrittivo: bozza) */}
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-semibold text-cream mb-1">
          Come vuoi salvar{isMultiple ? "le" : "la"}?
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
          <div className="flex items-center justify-between text-sm font-semibold text-cream gap-2">
            <span className="truncate">{progressLabel}</span>
            <span className="tabular-nums shrink-0">{progressPercent}%</span>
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
          disabled={isWorking || queue.length === 0}
          className="gel-button-primary min-h-[48px] rounded-full px-6 py-3 text-base font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isWorking
            ? "Caricamento in corso…"
            : isMultiple
              ? status === "published"
                ? `Carica e pubblica ${queue.length} disegni`
                : `Carica ${queue.length} disegni come bozze`
              : status === "published"
                ? "Carica e pubblica"
                : "Carica come bozza"}
        </button>
      </div>
    </form>
  );
}
