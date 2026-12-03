export const MAX_INPUT_FILE_BYTES = 60 * 1024 * 1024; // 60 MB
export const MAX_INPUT_MEGAPIXELS = 100;
const MAX_INPUT_PIXELS = MAX_INPUT_MEGAPIXELS * 1_000_000;

export const THUMB_MAX_SIDE = 600;
export const DISPLAY_MAX_SIDE = 2000;
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
const WEBP_QUALITY = 0.82;
const JPEG_QUALITY = 0.85;

export interface ProcessedVariant {
  blob: Blob;
  mimeType: "image/webp" | "image/jpeg";
  ext: "webp" | "jpg";
  width: number;
  height: number;
  size: number;
}

export interface ProcessedArtworkImages {
  thumb: ProcessedVariant;
  display: ProcessedVariant;
  og: ProcessedVariant;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  blurTint: string;
}

const ACCEPTED_INPUT_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);

export function validateInputImageFile(file: File): void {
  const mime = file.type.toLowerCase();
  const hasAcceptedMime = ACCEPTED_INPUT_TYPES.has(mime);
  const hasAcceptedExt = /\.(png|jpe?g)$/i.test(file.name);

  if (!hasAcceptedMime && !hasAcceptedExt) {
    throw new Error(
      "Formato non supportato: carica un file PNG o JPG esportato da Krita o dal telefono."
    );
  }

  if (file.size === 0) {
    throw new Error("Il file selezionato sembra vuoto. Prova a sceglierlo di nuovo.");
  }

  if (file.size > MAX_INPUT_FILE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `Questo file pesa ${sizeMb} MB: il limite massimo è 60 MB. Prova a salvarlo leggermente più compatto.`
    );
  }
}

export function computeContainedSize(
  srcWidth: number,
  srcHeight: number,
  maxSide: number
): { width: number; height: number } {
  const longest = Math.max(srcWidth, srcHeight);
  if (longest <= maxSide) {
    return { width: srcWidth, height: srcHeight };
  }

  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/webp" | "image/jpeg",
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Impossibile esportare l'immagine dal browser."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

async function encodeWebpWithJpegFallback(
  sourceCanvas: HTMLCanvasElement
): Promise<ProcessedVariant> {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;

  const webpBlob = await canvasToBlob(sourceCanvas, "image/webp", WEBP_QUALITY);
  if (webpBlob.type === "image/webp") {
    return {
      blob: webpBlob,
      mimeType: "image/webp",
      ext: "webp",
      width,
      height,
      size: webpBlob.size,
    };
  }

  // Fallback per browser che non codificano WebP: sfondo crepuscolare opaco + JPEG
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.width = width;
  fallbackCanvas.height = height;
  const ctx = fallbackCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("Il browser non riesce a preparare il canvas per l'immagine.");
  }
  ctx.fillStyle = "#1E1236";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(sourceCanvas, 0, 0);

  try {
    const jpegBlob = await canvasToBlob(
      fallbackCanvas,
      "image/jpeg",
      JPEG_QUALITY
    );
    return {
      blob: jpegBlob,
      mimeType: "image/jpeg",
      ext: "jpg",
      width,
      height,
      size: jpegBlob.size,
    };
  } finally {
    fallbackCanvas.width = 0;
    fallbackCanvas.height = 0;
  }
}

function sampleBlurTint(canvas: HTMLCanvasElement): string {
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = 8;
  sampleCanvas.height = 8;
  const ctx = sampleCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "#3B2468";

  try {
    ctx.fillStyle = "#3B2468";
    ctx.fillRect(0, 0, 8, 8);
    ctx.drawImage(canvas, 0, 0, 8, 8);
    const data = ctx.getImageData(0, 0, 8, 8).data;

    let r = 0;
    let g = 0;
    let b = 0;
    const pixels = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }

    // Scuriamo leggermente la tinta media per armonizzarla con le card crepuscolari
    const avgR = Math.round((r / pixels) * 0.65 + 30 * 0.35);
    const avgG = Math.round((g / pixels) * 0.65 + 18 * 0.35);
    const avgB = Math.round((b / pixels) * 0.65 + 54 * 0.35);

    const toHex = (n: number) =>
      Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return `#${toHex(avgR)}${toHex(avgG)}${toHex(avgB)}`;
  } catch {
    return "#3B2468";
  } finally {
    sampleCanvas.width = 0;
    sampleCanvas.height = 0;
  }
}

async function renderOgJpeg(
  displayCanvas: HTMLCanvasElement
): Promise<ProcessedVariant> {
  const ogCanvas = document.createElement("canvas");
  ogCanvas.width = OG_WIDTH;
  ogCanvas.height = OG_HEIGHT;

  const ctx = ogCanvas.getContext("2d");
  if (!ctx) {
    throw new Error("Impossibile creare l'anteprima social dell'immagine.");
  }

  try {
    // Sfondo gradiente crepuscolare coerente con PROJECT.md §7
    const gradient = ctx.createLinearGradient(0, 0, 0, OG_HEIGHT);
    gradient.addColorStop(0, "#1E1236");
    gradient.addColorStop(0.55, "#3B2468");
    gradient.addColorStop(1, "#8A4F9E");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);

    // Leggero bagliore morbido al centro
    const glow = ctx.createRadialGradient(
      OG_WIDTH / 2,
      OG_HEIGHT / 2,
      40,
      OG_WIDTH / 2,
      OG_HEIGHT / 2,
      OG_WIDTH * 0.52
    );
    glow.addColorStop(0, "rgba(255, 143, 199, 0.22)");
    glow.addColorStop(1, "rgba(255, 143, 199, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, OG_WIDTH, OG_HEIGHT);

    // Disegna l'opera centrata in modalità contain senza mai ingrandire immagini piccole
    const padX = 56;
    const padY = 36;
    const maxW = OG_WIDTH - padX * 2;
    const maxH = OG_HEIGHT - padY * 2;
    const scale = Math.min(
      1,
      maxW / displayCanvas.width,
      maxH / displayCanvas.height
    );
    const drawW = Math.max(1, Math.round(displayCanvas.width * scale));
    const drawH = Math.max(1, Math.round(displayCanvas.height * scale));
    const drawX = Math.round((OG_WIDTH - drawW) / 2);
    const drawY = Math.round((OG_HEIGHT - drawH) / 2);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.save();
    ctx.shadowColor = "rgba(18, 9, 36, 0.45)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(displayCanvas, drawX, drawY, drawW, drawH);
    ctx.restore();

    const ogBlob = await canvasToBlob(ogCanvas, "image/jpeg", JPEG_QUALITY);
    return {
      blob: ogBlob,
      mimeType: "image/jpeg",
      ext: "jpg",
      width: OG_WIDTH,
      height: OG_HEIGHT,
      size: ogBlob.size,
    };
  } finally {
    ogCanvas.width = 0;
    ogCanvas.height = 0;
  }
}

async function decodeWithExifOrientation(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return await createImageBitmap(file);
  }
}

/**
 * Pipeline immagini nel browser:
 * - valida tipo/peso/megapixel
 * - decodifica rispettando l'orientamento EXIF
 * - libera subito la bitmap originale con bitmap.close() appena disegnata sul canvas display
 * - genera thumb (~600 px), display (~2000 px) e og (1200x630 JPEG)
 */
export async function processArtworkImageInBrowser(
  file: File
): Promise<ProcessedArtworkImages> {
  validateInputImageFile(file);

  const bitmap = await decodeWithExifOrientation(file);
  const originalWidth = bitmap.width;
  const originalHeight = bitmap.height;

  const displayCanvas = document.createElement("canvas");
  const thumbCanvas = document.createElement("canvas");

  try {
    if (originalWidth <= 0 || originalHeight <= 0) {
      throw new Error("Non riesco a leggere le dimensioni di questa immagine.");
    }

    const totalPixels = originalWidth * originalHeight;
    if (totalPixels > MAX_INPUT_PIXELS) {
      const mp = (totalPixels / 1_000_000).toFixed(1);
      throw new Error(
        `Questa immagine è molto grande (${mp} megapixel, limite ${MAX_INPUT_MEGAPIXELS} MP). Esportala da Krita con lato lungo sotto 10.000 px.`
      );
    }

    const displaySize = computeContainedSize(
      originalWidth,
      originalHeight,
      DISPLAY_MAX_SIDE
    );
    displayCanvas.width = displaySize.width;
    displayCanvas.height = displaySize.height;

    const displayCtx = displayCanvas.getContext("2d");
    if (!displayCtx) {
      throw new Error("Il browser non supporta la preparazione delle immagini.");
    }

    displayCtx.imageSmoothingEnabled = true;
    displayCtx.imageSmoothingQuality = "high";
    displayCtx.drawImage(bitmap, 0, 0, displaySize.width, displaySize.height);
  } finally {
    // Libera immediatamente la memoria della bitmap originale appena disegnata sul canvas
    bitmap.close();
  }

  try {
    const thumbSize = computeContainedSize(
      displayCanvas.width,
      displayCanvas.height,
      THUMB_MAX_SIDE
    );
    thumbCanvas.width = thumbSize.width;
    thumbCanvas.height = thumbSize.height;

    const thumbCtx = thumbCanvas.getContext("2d");
    if (!thumbCtx) {
      throw new Error("Impossibile creare la miniatura dell'opera.");
    }
    thumbCtx.imageSmoothingEnabled = true;
    thumbCtx.imageSmoothingQuality = "high";
    thumbCtx.drawImage(displayCanvas, 0, 0, thumbSize.width, thumbSize.height);

    const blurTint = sampleBlurTint(thumbCanvas);

    const [display, thumb, og] = await Promise.all([
      encodeWebpWithJpegFallback(displayCanvas),
      encodeWebpWithJpegFallback(thumbCanvas),
      renderOgJpeg(displayCanvas),
    ]);

    return {
      thumb,
      display,
      og,
      width: display.width,
      height: display.height,
      originalWidth,
      originalHeight,
      blurTint,
    };
  } finally {
    displayCanvas.width = 0;
    displayCanvas.height = 0;
    thumbCanvas.width = 0;
    thumbCanvas.height = 0;
  }
}

export const ABOUT_MAX_SIDE = 1200;

/**
 * Ottimizza nel browser l'immagine opzionale per la pagina "Chi sono"
 * (max ~1200 px sul lato lungo, WebP con fallback JPEG).
 */
export async function processAboutImageInBrowser(
  file: File
): Promise<ProcessedVariant> {
  validateInputImageFile(file);

  const bitmap = await decodeWithExifOrientation(file);
  const originalWidth = bitmap.width;
  const originalHeight = bitmap.height;

  const canvas = document.createElement("canvas");
  try {
    if (originalWidth <= 0 || originalHeight <= 0) {
      throw new Error("Non riesco a leggere le dimensioni di questa immagine.");
    }

    const totalPixels = originalWidth * originalHeight;
    if (totalPixels > MAX_INPUT_PIXELS) {
      const mp = (totalPixels / 1_000_000).toFixed(1);
      throw new Error(
        `Questa immagine è molto grande (${mp} megapixel, limite ${MAX_INPUT_MEGAPIXELS} MP).`
      );
    }

    const targetSize = computeContainedSize(
      originalWidth,
      originalHeight,
      ABOUT_MAX_SIDE
    );
    canvas.width = targetSize.width;
    canvas.height = targetSize.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Il browser non supporta la preparazione delle immagini.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, targetSize.width, targetSize.height);
  } finally {
    bitmap.close();
  }

  try {
    return await encodeWebpWithJpegFallback(canvas);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
