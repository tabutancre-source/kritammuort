import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import {
  ALLOWED_BLOB_CONTENT_TYPES,
  isValidBlobUploadPathname,
  MAX_BLOB_FILE_BYTES,
} from "@/lib/blob-validation";

export async function POST(request: Request): Promise<NextResponse> {
  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json(
      { error: "Richiesta non valida." },
      { status: 400 }
    );
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // Verifica sessione admin obbligatoria prima di emettere qualsiasi token
        await requireAdminSession();

        if (!isValidBlobUploadPathname(pathname)) {
          throw new Error("INVALID_BLOB_PATHNAME");
        }

        return {
          allowedContentTypes: [...ALLOWED_BLOB_CONTENT_TYPES],
          maximumSizeInBytes: MAX_BLOB_FILE_BYTES,
          addRandomSuffix: false,
          allowOverwrite: false,
        };
      },
      // Nessuna scrittura DB in onUploadCompleted: il webhook non raggiunge localhost.
      // La riga viene salvata tramite Server Action (createArtworkAction) dopo i 3 upload.
      onUploadCompleted: async () => {},
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "UNAUTHORIZED_ADMIN_SESSION") {
      return NextResponse.json(
        { error: "Sessione non autorizzata. Accedi di nuovo in /admin." },
        { status: 401 }
      );
    }

    if (message === "INVALID_BLOB_PATHNAME") {
      return NextResponse.json(
        { error: "Percorso file non consentito." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Impossibile autorizzare il caricamento dell'immagine." },
      { status: 400 }
    );
  }
}
