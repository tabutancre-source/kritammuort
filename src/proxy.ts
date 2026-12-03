import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const ADMIN_SESSION_COOKIE = "kritammuort_admin_session";

/**
 * Controllo ottimistico rapido sulle rotte /admin (convenzione Next.js 16: proxy.ts).
 * La verifica crittografica completa del cookie viene comunque ripetuta
 * dentro ogni Server Component, Server Action e Route Handler admin.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token || !token.includes(".")) {
    const loginUrl = new URL("/admin/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
