import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { MoonIcon, StrawberryIcon } from "@/components/Icons";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Accesso",
  robots: {
    index: false,
    follow: false,
  },
};

async function RedirectIfAuthenticated() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }
  return null;
}

export default function AdminLoginPage() {
  return (
    <main className="min-h-[80dvh] flex items-center justify-center">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>

      <section className="glass-panel rounded-[28px] p-6 sm:p-8 w-full max-w-md flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-full bg-bg-deep/80 border border-white/20 flex items-center justify-center text-candy-pink shadow-md">
            <MoonIcon className="w-7 h-7" />
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-cream">
            Bentornata nello studio
          </h1>
          <p className="text-sm text-cream/90 leading-relaxed">
            Area riservata per caricare e curare i tuoi disegni con calma.
          </p>
        </div>

        <LoginForm />

        <div className="pt-2 border-t border-white/15 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold text-cream/90 hover:text-candy-pink transition-colors"
          >
            <StrawberryIcon className="w-4 h-4" />
            <span>Torna alla galleria pubblica</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
