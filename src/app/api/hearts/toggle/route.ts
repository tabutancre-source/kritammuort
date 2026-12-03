import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@/lib/blob-validation";
import { hasDatabaseUrl } from "@/lib/db";
import {
  checkAndIncrementHeartRateLimit,
  getVisitorCookieOptions,
  hashVisitorToken,
  HEARTS_CACHE_TAG,
  isValidVisitorToken,
  toggleArtworkHeart,
  VISITOR_COOKIE,
} from "@/lib/hearts";
import { extractClientIp, hashClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasDatabaseUrl()) {
    return NextResponse.json(
      { error: "Database non configurato." },
      { status: 503 }
    );
  }

  let body: { artworkId?: unknown };
  try {
    body = (await request.json()) as { artworkId?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Richiesta non valida." },
      { status: 400 }
    );
  }

  const artworkId = typeof body.artworkId === "string" ? body.artworkId.trim() : "";
  if (!isValidUuid(artworkId)) {
    return NextResponse.json(
      { error: "Identificativo opera non valido." },
      { status: 400 }
    );
  }

  try {
    const ipHash = hashClientIp(extractClientIp(request.headers), "heart-ip");
    const allowed = await checkAndIncrementHeartRateLimit(ipHash);
    if (!allowed) {
      return NextResponse.json(
        { error: "Troppi cuori ravvicinati: riprova tra un minuto." },
        { status: 429 }
      );
    }

    const cookieStore = await cookies();
    const existingToken = cookieStore.get(VISITOR_COOKIE)?.value;
    const isNewVisitor = !isValidVisitorToken(existingToken);
    const visitorToken = isNewVisitor
      ? crypto.randomUUID()
      : existingToken;

    const visitorHash = hashVisitorToken(visitorToken);
    const result = await toggleArtworkHeart(artworkId, visitorHash);

    if (!result) {
      return NextResponse.json(
        { error: "Opera non trovata o non pubblicata." },
        { status: 404 }
      );
    }

    revalidateTag(HEARTS_CACHE_TAG, "max");

    const response = NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });

    if (isNewVisitor) {
      response.cookies.set(
        VISITOR_COOKIE,
        visitorToken,
        getVisitorCookieOptions()
      );
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: "Non sono riuscito a salvare il cuore. Riprova." },
      { status: 500 }
    );
  }
}
