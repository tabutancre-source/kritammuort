export const ALLOWED_BLOB_CONTENT_TYPES = [
  "image/webp",
  "image/jpeg",
] as const;

export const MAX_BLOB_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file

const UUID_V4_OR_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Allineato a addRandomSuffix: false in handleUpload():
 * ogni file deve stare esattamente sotto artworks/<uuid>/(thumb|display|og).(webp|jpg)
 * (con og obbligatoriamente .jpg).
 */
const UPLOAD_PATHNAME_REGEX =
  /^artworks\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/(?:(thumb|display)\.(webp|jpg)|(og)\.jpg)$/i;

const SITE_ABOUT_PATHNAME_REGEX =
  /^site\/about-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$/i;

export function isValidUuid(value: string): boolean {
  return UUID_V4_OR_V7_REGEX.test(value);
}

export function isValidBlobUploadPathname(pathname: string): boolean {
  const normalized = pathname.replace(/^\/+/, "");
  return (
    UPLOAD_PATHNAME_REGEX.test(normalized) ||
    SITE_ABOUT_PATHNAME_REGEX.test(normalized)
  );
}

/**
 * Ricava l'host esatto del nostro store pubblico Vercel Blob.
 * Il token standard ha formato `vercel_blob_rw_<storeId>_<secret>`,
 * che corrisponde a `<storeId>.public.blob.vercel-storage.com`.
 */
export function getExpectedBlobHost(): string {
  const explicitHost = process.env.BLOB_STORE_HOST?.trim().toLowerCase();
  if (explicitHost) {
    return explicitHost;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN mancante: impossibile verificare l'host dello store Blob."
    );
  }

  const match = /^vercel_blob_rw_([a-z0-9]+)_/i.exec(token);
  if (!match?.[1]) {
    throw new Error(
      "Formato di BLOB_READ_WRITE_TOKEN non riconosciuto: imposta BLOB_STORE_HOST."
    );
  }

  return `${match[1].toLowerCase()}.public.blob.vercel-storage.com`;
}

export function validateArtworkBlobUrl(
  rawUrl: string,
  artworkId: string,
  variant: "thumb" | "display" | "og"
): string {
  if (!isValidUuid(artworkId)) {
    throw new Error("Identificativo opera non valido.");
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`URL ${variant} non valido.`);
  }

  if (parsed.protocol !== "https:") {
    throw new Error(`URL ${variant} deve usare HTTPS.`);
  }

  const expectedHost = getExpectedBlobHost();
  if (parsed.hostname.toLowerCase() !== expectedHost) {
    throw new Error(
      `URL ${variant} non appartiene allo store Blob autorizzato.`
    );
  }

  const extPattern = variant === "og" ? "jpg" : "(?:webp|jpg)";
  const expectedPathRegex = new RegExp(
    `^/artworks/${artworkId}/${variant}\\.${extPattern}$`,
    "i"
  );

  if (!expectedPathRegex.test(parsed.pathname)) {
    throw new Error(`Percorso Blob non valido per ${variant}.`);
  }

  return parsed.toString();
}

export function validateSiteAboutBlobUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("URL immagine 'Chi sono' non valido.");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("L'immagine 'Chi sono' deve usare HTTPS.");
  }

  const expectedHost = getExpectedBlobHost();
  if (parsed.hostname.toLowerCase() !== expectedHost) {
    throw new Error(
      "L'immagine 'Chi sono' non appartiene allo store Blob autorizzato."
    );
  }

  const normalizedPath = parsed.pathname.replace(/^\/+/, "");
  if (!SITE_ABOUT_PATHNAME_REGEX.test(normalizedPath)) {
    throw new Error("Percorso Blob non valido per l'immagine 'Chi sono'.");
  }

  return parsed.toString();
}

export function isManagedBlobUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return parsed.hostname.toLowerCase() === getExpectedBlobHost();
  } catch {
    return false;
  }
}
