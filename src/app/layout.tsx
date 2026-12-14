import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import MenuUsuario from "@/components/MenuUsuario";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "StarDex · Descubre a quien te inspira", template: "%s · StarDex" },
  description:
    "Red social para seguir a cantantes, actores, deportistas, escritores, científicos y talento emergente: biografías, música, videos y novedades.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="cielo flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-white/5 bg-[#070712]/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
            <Link href="/" className="shrink-0 text-xl font-black tracking-tight">
              <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Star</span>Dex
            </Link>
            <div className="flex-1">
              <Suspense>
                <Buscador compacto />
              </Suspense>
            </div>
            <Suspense fallback={<span className="h-9 w-20 animate-pulse rounded-full bg-white/5" />}>
              <MenuUsuario />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16">{children}</main>
        <footer className="border-t border-white/5 py-6 text-center text-xs text-slate-500">
          Datos de Wikipedia (CC BY-SA) y Deezer. StarDex · Proyecto de Ulises Camacho Pérez
        </footer>
      </body>
    </html>
  );
}
