import { list } from "@vercel/blob";

export const BLOB_SOFT_LIMIT_BYTES = 1024 * 1024 * 1024; // 1 GB indicativo

export interface BlobStorageUsage {
  configured: boolean;
  available: boolean;
  totalBytes: number;
  fileCount: number;
  limitBytes: number;
  percent: number;
}

/**
 * Calcola lo spazio totale occupato su Vercel Blob (usato SOLO in /admin).
 */
export async function getBlobStorageUsage(): Promise<BlobStorageUsage> {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) {
    return {
      configured: false,
      available: false,
      totalBytes: 0,
      fileCount: 0,
      limitBytes: BLOB_SOFT_LIMIT_BYTES,
      percent: 0,
    };
  }

  try {
    let cursor: string | undefined;
    let totalBytes = 0;
    let fileCount = 0;

    do {
      const result = await list({
        limit: 1000,
        cursor,
      });

      for (const blob of result.blobs) {
        totalBytes += blob.size;
        fileCount += 1;
      }

      cursor = result.hasMore ? result.cursor : undefined;
    } while (cursor);

    const percent = Math.min(
      100,
      Math.round((totalBytes / BLOB_SOFT_LIMIT_BYTES) * 1000) / 10
    );

    return {
      configured: true,
      available: true,
      totalBytes,
      fileCount,
      limitBytes: BLOB_SOFT_LIMIT_BYTES,
      percent,
    };
  } catch {
    return {
      configured: true,
      available: false,
      totalBytes: 0,
      fileCount: 0,
      limitBytes: BLOB_SOFT_LIMIT_BYTES,
      percent: 0,
    };
  }
}
