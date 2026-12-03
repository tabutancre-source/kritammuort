"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { updateSiteSettingsAction } from "@/app/admin/actions";
import type { SiteSettings } from "@/lib/artwork-types";
import {
  processAboutImageInBrowser,
  validateInputImageFile,
} from "@/lib/image-pipeline";

export function SiteSettingsForm({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [siteTitle, setSiteTitle] = useState(initialSettings.siteTitle);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [aboutText, setAboutText] = useState(initialSettings.aboutText);
  const [savedImageUrl, setSavedImageUrl] = useState<string | null>(
    initialSettings.aboutImageUrl ?? null
  );

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(
    null
  );
  const [removeCurrentImage, setRemoveCurrentImage] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) {
        URL.revokeObjectURL(pendingPreviewUrl);
      }
    };
  }, [pendingPreviewUrl]);

  const handleSelectImage = (file: File | null) => {
    setError(null);
    setFeedback(null);

    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
      setPendingPreviewUrl(null);
    }

    if (!file) {
      setPendingFile(null);
      return;
    }

    try {
      validateInputImageFile(file);
    } catch (err) {
      setPendingFile(null);
      setError(
        err instanceof Error
          ? err.message
          : "File non valido. Scegli un PNG o JPG."
      );
      return;
    }

    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setRemoveCurrentImage(false);
  };

  const handleRemoveImage = () => {
    setError(null);
    setFeedback(null);
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
      setPendingPreviewUrl(null);
    }
    setPendingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setRemoveCurrentImage(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFeedback(null);
    setIsSaving(true);

    try {
      let aboutImageAction: "keep" | "replace" | "remove" = "keep";
      let newAboutImageUrl: string | undefined;

      if (pendingFile) {
        const processed = await processAboutImageInBrowser(pendingFile);
        const fileUuid = crypto.randomUUID();
        const uploaded = await upload(
          `site/about-${fileUuid}.${processed.ext}`,
          processed.blob,
          {
            access: "public",
            handleUploadUrl: "/api/admin/blob-upload",
            contentType: processed.mimeType,
          }
        );
        aboutImageAction = "replace";
        newAboutImageUrl = uploaded.url;
      } else if (removeCurrentImage) {
        aboutImageAction = "remove";
      }

      const result = await updateSiteSettingsAction({
        siteTitle,
        tagline,
        aboutText,
        aboutImageAction,
        newAboutImageUrl,
      });

      if (!result.ok) {
        setError(result.error ?? "Impossibile salvare le modifiche.");
        return;
      }

      if (pendingPreviewUrl) {
        URL.revokeObjectURL(pendingPreviewUrl);
        setPendingPreviewUrl(null);
      }
      setPendingFile(null);
      setRemoveCurrentImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSavedImageUrl(result.aboutImageUrl ?? null);
      setFeedback("Identità e pagina 'Chi sono' aggiornate!");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Qualcosa è andato storto durante il salvataggio."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const displayedImageUrl =
    pendingPreviewUrl ?? (!removeCurrentImage ? savedImageUrl : null);

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-[28px] p-5 sm:p-7 flex flex-col gap-5"
    >
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-cream">
          Identità e &ldquo;Chi sono&rdquo;
        </h2>
        <p className="text-sm text-cream/85 mt-0.5">
          Personalizza il nome della galleria, la frase introduttiva e la tua
          presentazione.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="site-title"
            className="text-sm font-semibold text-cream"
          >
            Titolo del sito *
          </label>
          <input
            id="site-title"
            type="text"
            required
            maxLength={80}
            value={siteTitle}
            disabled={isSaving}
            onChange={(e) => setSiteTitle(e.target.value)}
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="site-tagline"
            className="text-sm font-semibold text-cream"
          >
            Sottotitolo *
          </label>
          <input
            id="site-tagline"
            type="text"
            required
            maxLength={240}
            value={tagline}
            disabled={isSaving}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full min-h-[46px] rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-2.5 text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="site-about-text"
            className="text-sm font-semibold text-cream"
          >
            Testo &ldquo;Chi sono&rdquo; * (usa una riga vuota per separare i
            paragrafi)
          </label>
          <textarea
            id="site-about-text"
            rows={5}
            required
            maxLength={4000}
            value={aboutText}
            disabled={isSaving}
            onChange={(e) => setAboutText(e.target.value)}
            className="w-full rounded-2xl bg-bg-deep/80 border border-white/25 px-4 py-3 text-base text-cream focus-visible:outline-3 focus-visible:outline-candy-pink focus-visible:outline-offset-2 disabled:opacity-60"
          />
        </div>
      </div>

      {/* Immagine opzionale Chi sono */}
      <div className="flex flex-col gap-3">
        <span className="text-sm font-semibold text-cream">
          Immagine per &ldquo;Chi sono&rdquo; (facoltativa)
        </span>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {displayedImageUrl ? (
            <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/20 bg-bg-deep shrink-0">
              {pendingPreviewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={displayedImageUrl}
                  alt="Anteprima immagine Chi sono"
                  className="w-full h-full object-cover block"
                />
              ) : (
                <Image
                  src={displayedImageUrl}
                  alt="Immagine attuale Chi sono"
                  width={192}
                  height={192}
                  unoptimized
                  className="w-full h-full object-cover block"
                />
              )}
            </div>
          ) : (
            <div className="w-24 h-24 rounded-2xl border border-dashed border-white/25 bg-bg-deep/50 flex items-center justify-center text-xs text-moon text-center px-2 shrink-0">
              Nessuna immagine
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              id="site-about-image"
              type="file"
              accept="image/png,image/jpeg"
              disabled={isSaving}
              onChange={(e) => handleSelectImage(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
            <label
              htmlFor="site-about-image"
              className="gel-button-glass min-h-[44px] inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              {displayedImageUrl ? "Sostituisci immagine" : "Scegli immagine"}
            </label>

            {displayedImageUrl && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleRemoveImage}
                className="min-h-[44px] rounded-full bg-bg-deep/80 border border-strawberry/60 px-4 py-2 text-sm font-semibold text-cream hover:bg-strawberry hover:text-bg-deep transition-colors cursor-pointer disabled:opacity-50"
              >
                Rimuovi immagine
              </button>
            )}
          </div>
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
          className="rounded-2xl bg-bg-deep/90 border border-strawberry/75 px-4 py-3 text-sm font-semibold text-cream"
        >
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isSaving}
          className="gel-button-primary min-h-[48px] rounded-full px-6 py-3 text-base font-bold cursor-pointer disabled:opacity-50"
        >
          {isSaving ? "Salvataggio in corso…" : "Salva impostazioni sito"}
        </button>
      </div>
    </form>
  );
}
