import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAllArtworksForAdmin } from "@/lib/artworks";
import { requireAdminPageSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Gestione opere",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminDashboardLoader() {
  await requireAdminPageSession();
  const artworks = await getAllArtworksForAdmin();
  return <AdminDashboard artworks={artworks} />;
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
