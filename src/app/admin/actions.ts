"use server";

import { del } from "@vercel/blob";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ArtworkStatus } from "@/lib/artwork-types";
import {
  ARTWORKS_CACHE_TAG,
  artworkCacheTag,
  generateUniqueSlug,
  isValidStatus,
  parseTagsInput,
} from "@/lib/artworks";
import {
  clearAdminSessionCookie,
  requireAdminSession,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth";
import {
  isManagedBlobUrl,
  isValidUuid,
  validateArtworkBlobUrl,
  validateSiteAboutBlobUrl,
} from "@/lib/blob-validation";
import { getSql } from "@/lib/db";
import { SITE_SETTINGS_CACHE_TAG } from "@/lib/site-settings";
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  extractClientIp,
  hashClientIp,
  recordFailedLoginAttempt,
} from "@/lib/rate-limit";

export interface LoginActionState {
  error?: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
  id?: string;
  slug?: string;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_REGEX = /^#[0-9a-f]{6}$/i;

function normalizeOptionalText(
  value: string | undefined,
  maxLength: number
): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

function normalizeMadeOn(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  if (!ISO_DATE_REGEX.test(trimmed)) {
    throw new Error("La data dell'opera non è valida (usa il formato AAAA-MM-GG).");
  }
  return trimmed;
}

function normalizeBlurTint(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  return HEX_COLOR_REGEX.test(trimmed) ? trimmed : "#3B2468";
}

async function cleanupBlobsSafely(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  try {
    await del(urls);
  } catch {
    // Non mascheriamo l'errore originale se la pulizia best-effort fallisce
  }
}

export async function loginAdminAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const password = String(formData.get("password") ?? "");
  if (!password) {
    return { error: "Inserisci la password per entrare." };
  }

  let ipHash: string;
  try {
    const headerStore = await headers();
    const clientIp = extractClientIp(headerStore);
    ipHash = hashClientIp(clientIp);
  } catch {
    return {
      error:
        "Configurazione di sicurezza incompleta sul server. Controlla le variabili d'ambiente.",
    };
  }

  let rateStatus;
  try {
    rateStatus = await checkLoginRateLimit(ipHash);
  } catch {
    return {
      error:
        "Impossibile raggiungere il database in questo momento. Riprova tra qualche secondo.",
    };
  }

  if (!rateStatus.allowed) {
    const minutes = Math.max(1, Math.ceil(rateStatus.retryAfterSeconds / 60));
    return {
      error: `Troppi tentativi ravvicinati. Attendi circa ${minutes} ${minutes === 1 ? "minuto" : "minuti"} prima di riprovare.`,
    };
  }

  if (!verifyAdminPassword(password)) {
    try {
      const attempt = await recordFailedLoginAttempt(ipHash);
      if (attempt.locked) {
        return {
          error:
            "Troppi tentativi ravvicinati. Riprova tra 15 minuti.",
        };
      }
    } catch {
      // Anche se il log del tentativo fallisce, restituiamo sempre errore generico
    }
    return { error: "Password non corretta. Riprova con calma." };
  }

  try {
    await clearLoginAttempts(ipHash);
  } catch {
    // Non blocchiamo un login valido se la pulizia del contatore fallisce
  }

  await setAdminSessionCookie();
  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}

export interface CreateArtworkInput {
  id: string;
  title: string;
  description?: string;
  altText?: string;
  tagsInput?: string;
  madeOn?: string;
  status: ArtworkStatus;
  thumbUrl: string;
  displayUrl: string;
  ogUrl: string;
  blurTint?: string;
  width: number;
  height: number;
}

export async function createArtworkAction(
  input: CreateArtworkInput
): Promise<ActionResult> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  // Raccogliamo gli URL che passano la verifica host per poterli ripulire in caso di errore DB
  const validatedBlobUrls: string[] = [];

  try {
    if (!isValidUuid(input.id)) {
      return { ok: false, error: "Identificativo dell'opera non valido." };
    }

    const thumbUrl = validateArtworkBlobUrl(input.thumbUrl, input.id, "thumb");
    validatedBlobUrls.push(thumbUrl);
    const displayUrl = validateArtworkBlobUrl(
      input.displayUrl,
      input.id,
      "display"
    );
    validatedBlobUrls.push(displayUrl);
    const ogUrl = validateArtworkBlobUrl(input.ogUrl, input.id, "og");
    validatedBlobUrls.push(ogUrl);

    const title = input.title.trim().slice(0, 140);
    if (!title) {
      await cleanupBlobsSafely(validatedBlobUrls);
      return { ok: false, error: "Scrivi un titolo per questa opera." };
    }

    if (!isValidStatus(input.status)) {
      await cleanupBlobsSafely(validatedBlobUrls);
      return { ok: false, error: "Stato dell'opera non valido." };
    }

    const width = Math.round(Number(input.width));
    const height = Math.round(Number(input.height));
    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0 ||
      width > 10000 ||
      height > 10000
    ) {
      await cleanupBlobsSafely(validatedBlobUrls);
      return { ok: false, error: "Dimensioni immagine non valide." };
    }

    const description = normalizeOptionalText(input.description, 2000);
    const altText = normalizeOptionalText(input.altText, 400) ?? title;
    const tags = parseTagsInput(input.tagsInput ?? "");
    const madeOn = normalizeMadeOn(input.madeOn);
    const blurTint = normalizeBlurTint(input.blurTint);

    const slug = await generateUniqueSlug(title);
    const sql = getSql();

    await sql`
      INSERT INTO artworks (
        id, slug, title, description, alt_text, tags, made_on, status,
        thumb_url, display_url, og_url, blur_tint, width, height, sort_order
      )
      VALUES (
        ${input.id}::uuid,
        ${slug},
        ${title},
        ${description},
        ${altText},
        ${tags},
        ${madeOn}::date,
        ${input.status},
        ${thumbUrl},
        ${displayUrl},
        ${ogUrl},
        ${blurTint},
        ${width},
        ${height},
        (SELECT COALESCE(MIN(sort_order), 1) - 1 FROM artworks)
      )
    `;

    updateTag(ARTWORKS_CACHE_TAG);
    updateTag(artworkCacheTag(slug));

    return { ok: true, id: input.id, slug };
  } catch (error) {
    await cleanupBlobsSafely(validatedBlobUrls);
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Non sono riuscito a salvare l'opera. Riprova tra un attimo.";
    return { ok: false, error: message };
  }
}

export interface UpdateArtworkInput {
  id: string;
  title: string;
  description?: string;
  altText?: string;
  tagsInput?: string;
  madeOn?: string;
}

/**
 * Modifica i metadati di un'opera esistente senza mai cambiare lo slug né le immagini.
 */
export async function updateArtworkAction(
  input: UpdateArtworkInput
): Promise<ActionResult> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  try {
    if (!isValidUuid(input.id)) {
      return { ok: false, error: "Identificativo opera non valido." };
    }

    const title = input.title.trim().slice(0, 140);
    if (!title) {
      return { ok: false, error: "Il titolo non può essere vuoto." };
    }

    const description = normalizeOptionalText(input.description, 2000);
    const altText = normalizeOptionalText(input.altText, 400) ?? title;
    const tags = parseTagsInput(input.tagsInput ?? "");
    const madeOn = normalizeMadeOn(input.madeOn);

    const sql = getSql();
    const rows = (await sql`
      UPDATE artworks
      SET
        title = ${title},
        description = ${description},
        alt_text = ${altText},
        tags = ${tags},
        made_on = ${madeOn}::date,
        updated_at = NOW()
      WHERE id = ${input.id}::uuid
      RETURNING slug
    `) as Array<{ slug: string }>;

    const updated = rows[0];
    if (!updated) {
      return { ok: false, error: "Opera non trovata." };
    }

    updateTag(ARTWORKS_CACHE_TAG);
    updateTag(artworkCacheTag(updated.slug));

    return { ok: true, id: input.id, slug: updated.slug };
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Errore durante il salvataggio delle modifiche.";
    return { ok: false, error: message };
  }
}

export async function toggleArtworkStatusAction(
  id: string,
  nextStatus: ArtworkStatus
): Promise<ActionResult> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  if (!isValidUuid(id) || !isValidStatus(nextStatus)) {
    return { ok: false, error: "Richiesta non valida." };
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      UPDATE artworks
      SET status = ${nextStatus}, updated_at = NOW()
      WHERE id = ${id}::uuid
      RETURNING slug
    `) as Array<{ slug: string }>;

    const updated = rows[0];
    if (!updated) {
      return { ok: false, error: "Opera non trovata." };
    }

    updateTag(ARTWORKS_CACHE_TAG);
    updateTag(artworkCacheTag(updated.slug));

    return { ok: true, id, slug: updated.slug };
  } catch {
    return {
      ok: false,
      error: "Impossibile cambiare lo stato dell'opera. Riprova.",
    };
  }
}

export async function deleteArtworkAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  if (!isValidUuid(id)) {
    return { ok: false, error: "Identificativo opera non valido." };
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT slug, thumb_url, display_url, og_url
      FROM artworks
      WHERE id = ${id}::uuid
      LIMIT 1
    `) as Array<{
      slug: string;
      thumb_url: string;
      display_url: string;
      og_url: string;
    }>;

    const existing = rows[0];
    if (!existing) {
      return { ok: false, error: "Opera non trovata." };
    }

    const blobUrls = [
      existing.thumb_url,
      existing.display_url,
      existing.og_url,
    ].filter((u) => Boolean(u));

    if (blobUrls.length > 0) {
      await del(blobUrls);
    }

    await sql`
      DELETE FROM artworks
      WHERE id = ${id}::uuid
    `;

    updateTag(ARTWORKS_CACHE_TAG);
    updateTag(artworkCacheTag(existing.slug));

    return { ok: true, id, slug: existing.slug };
  } catch {
    return {
      ok: false,
      error: "Impossibile eliminare l'opera in questo momento. Riprova.",
    };
  }
}

export interface UpdateSiteSettingsInput {
  siteTitle: string;
  tagline: string;
  aboutText: string;
  aboutImageAction: "keep" | "replace" | "remove";
  newAboutImageUrl?: string;
}

export async function updateSiteSettingsAction(
  input: UpdateSiteSettingsInput
): Promise<ActionResult & { aboutImageUrl?: string | null }> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  let validatedNewUrl: string | null = null;

  try {
    const siteTitle = input.siteTitle.trim().slice(0, 80);
    if (!siteTitle) {
      return { ok: false, error: "Il titolo del sito non può essere vuoto." };
    }

    const tagline = input.tagline.trim().slice(0, 240);
    if (!tagline) {
      return { ok: false, error: "Il sottotitolo non può essere vuoto." };
    }

    const aboutText = input.aboutText.trim().slice(0, 4000);
    if (!aboutText) {
      return { ok: false, error: "Il testo 'Chi sono' non può essere vuoto." };
    }

    if (input.aboutImageAction === "replace") {
      if (!input.newAboutImageUrl) {
        return {
          ok: false,
          error: "Immagine 'Chi sono' mancante dopo il caricamento.",
        };
      }
      validatedNewUrl = validateSiteAboutBlobUrl(input.newAboutImageUrl);
    }

    const sql = getSql();
    const currentRows = (await sql`
      SELECT about_image_url
      FROM site_settings
      WHERE id = 1
      LIMIT 1
    `) as Array<{ about_image_url: string | null }>;

    const previousUrl = currentRows[0]?.about_image_url ?? null;

    let nextImageUrl: string | null = previousUrl;
    if (input.aboutImageAction === "remove") {
      nextImageUrl = null;
    } else if (input.aboutImageAction === "replace") {
      nextImageUrl = validatedNewUrl;
    }

    await sql`
      INSERT INTO site_settings (
        id, site_title, tagline, about_text, about_image_url, updated_at
      )
      VALUES (1, ${siteTitle}, ${tagline}, ${aboutText}, ${nextImageUrl}, NOW())
      ON CONFLICT (id) DO UPDATE SET
        site_title = EXCLUDED.site_title,
        tagline = EXCLUDED.tagline,
        about_text = EXCLUDED.about_text,
        about_image_url = EXCLUDED.about_image_url,
        updated_at = NOW()
    `;

    if (
      (input.aboutImageAction === "remove" ||
        input.aboutImageAction === "replace") &&
      previousUrl &&
      previousUrl !== nextImageUrl &&
      isManagedBlobUrl(previousUrl)
    ) {
      await cleanupBlobsSafely([previousUrl]);
    }

    updateTag(SITE_SETTINGS_CACHE_TAG);

    return { ok: true, aboutImageUrl: nextImageUrl };
  } catch (error) {
    if (validatedNewUrl) {
      await cleanupBlobsSafely([validatedNewUrl]);
    }
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Impossibile salvare le impostazioni del sito.";
    return { ok: false, error: message };
  }
}

export async function reorderArtworksAction(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await requireAdminSession();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return { ok: false, error: "Elenco opere non valido." };
  }

  const seen = new Set<string>();
  for (const id of orderedIds) {
    if (typeof id !== "string" || !isValidUuid(id) || seen.has(id)) {
      return { ok: false, error: "Identificativi opera non validi." };
    }
    seen.add(id);
  }

  try {
    const sql = getSql();
    const queries = orderedIds.map(
      (id, index) => sql`
        UPDATE artworks
        SET sort_order = ${index}, updated_at = NOW()
        WHERE id = ${id}::uuid
      `
    );

    await sql.transaction(queries);
    updateTag(ARTWORKS_CACHE_TAG);

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Impossibile salvare il nuovo ordine delle opere. Riprova.",
    };
  }
}
