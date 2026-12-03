import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAllArtworksForAdmin } from "@/lib/artworks";
import { requireAdminPageSession } from "@/lib/auth";
import { getBlobStorageUsage } from "@/lib/blob-storage";
import { getSiteSettingsForAdmin } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Gestione opere",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminDashboardLoader() {
  await requireAdminPageSession();
  const [artworks, siteSettings, blobUsage] = await Promise.all([
    getAllArtworksForAdmin(),
    getSiteSettingsForAdmin(),
    getBlobStorageUsage(),
  ]);
  return (
    <AdminDashboard
      artworks={artworks}
      siteSettings={siteSettings}
      blobUsage={blobUsage}
    />
  );
}

export default function AdminPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="glass-panel rounded-[28px] p-8 text-center text-cream font-semibold">
            Caricamento dello studio…
          </div>
        }
      >
        <AdminDashboardLoader />
      </Suspense>
    </main>
  );
}
