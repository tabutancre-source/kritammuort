import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@/lib/blob-validation";
import { hasDatabaseUrl } from "@/lib/db";
import {
  getHeartCountsForIds,
  getVisitorHeartedIds,
  hashVisitorToken,
  isValidVisitorToken,
  VISITOR_COOKIE,
} from "@/lib/hearts";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const noStoreHeaders = { "Cache-Control": "no-store" };

  const cookieStore = await cookies();
  const visitorToken = cookieStore.get(VISITOR_COOKIE)?.value;

  // Se il visitatore non ha ancora il cookie anonimo, evitiamo di svegliare Neon
  if (!isValidVisitorToken(visitorToken) || !hasDatabaseUrl()) {
    return NextResponse.json(
      { heartedIds: [], counts: {} },
      { headers: noStoreHeaders }
    );
  }

  const rawIds = request.nextUrl.searchParams.get("ids") ?? "";
  const ids = Array.from(
    new Set(
      rawIds
        .split(",")
        .map((id) => id.trim())
        .filter((id) => isValidUuid(id))
    )
  ).slice(0, 100);

  if (ids.length === 0) {
    return NextResponse.json(
      { heartedIds: [], counts: {} },
      { headers: noStoreHeaders }
    );
  }

  try {
    const visitorHash = hashVisitorToken(visitorToken);
    const [heartedIds, counts] = await Promise.all([
      getVisitorHeartedIds(visitorHash, ids),
      getHeartCountsForIds(ids),
    ]);

    return NextResponse.json(
      { heartedIds, counts },
      { headers: noStoreHeaders }
    );
  } catch {
    return NextResponse.json(
      { heartedIds: [], counts: {} },
      { headers: noStoreHeaders }
    );
  }
}
