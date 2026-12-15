import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import MenuUsuario from "@/components/MenuUsuario";
import "@fontsource-variable/bricolage-grotesque";
import LogoTMDB from "@/components/LogoTMDB";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "StarDex · Sigue a quien te inspira", template: "%s · StarDex" },
  description:
    "Sigue a cantantes, actores, deportistas, escritores, científicos y talento nuevo: su historia, su música y sus novedades en un solo lugar.",
};

function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M12 2l2.6 6.6L21 9.3l-5 4.6 1.5 6.8L12 17.3l-5.5 3.4L8 13.9 3 9.3l6.4-.7z" fill="#ffc567" />
      </svg>
      StarDex
    </Link>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="cielo flex min-h-full flex-col">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-marfil focus:px-4 focus:py-2 focus:text-noche">
          Saltar al contenido
        </a>
        <header className="sticky top-0 z-20 border-b border-borde/60 bg-noche/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:gap-6">
            <Logo />
            <nav aria-label="Principal" className="flex gap-4 whitespace-nowrap text-sm text-marfil/80 sm:gap-5">
              <Link href="/explorar/musica" className="hover:text-marfil">Explorar</Link>
              <Link href="/mis-estrellas" className="hover:text-marfil">Mis estrellas</Link>
            </nav>
            <div className="hidden flex-1 justify-end sm:flex">
              <Suspense>
                <Buscador />
              </Suspense>
            </div>
            <div className="ml-auto sm:ml-0">
              <Suspense fallback={<span className="block h-9 w-20 rounded-full bg-tinta" />}>
                <MenuUsuario />
              </Suspense>
            </div>
          </div>
          <div className="px-4 pb-3 sm:hidden">
            <Suspense>
              <Buscador />
            </Suspense>
          </div>
        </header>
        <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24">
          {children}
        </main>
        <footer className="border-t border-borde/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-estelar sm:flex-row sm:justify-between">
            <div className="space-y-2">
              <p>Biografías de Wikipedia (CC BY-SA), datos de Wikidata y TheSportsDB, escenas de TMDB, videos de YouTube y música de Deezer.</p>
              <p className="flex items-center gap-3 text-xs">
                <LogoTMDB />
                <span>This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
              </p>
            </div>
            <div className="shrink-0 space-y-2 sm:text-right">
              <nav aria-label="Legal" className="flex gap-4 sm:justify-end">
                <Link href="/privacidad" className="hover:text-marfil">Aviso de privacidad</Link>
                <Link href="/terminos" className="hover:text-marfil">Términos de uso</Link>
              </nav>
              <p>Hecho por Ulises Camacho Pérez</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
