"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Cancion } from "@/conectores/tipos";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Reproduce los fragmentos oficiales de 30 s de Deezer, uno a la vez.
export default function ReproductorCanciones({ canciones }: { canciones: Cancion[] }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [actual, setActual] = useState<number | null>(null);
  const [progreso, setProgreso] = useState(0);
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const a = new Audio();
    a.ontimeupdate = () => {
      setProgreso(a.duration ? a.currentTime / a.duration : 0);
      setSegundos(a.currentTime);
    };
    a.onended = () => setActual(null);
    audio.current = a;
    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
    };
  }, []);

  function alternar(c: Cancion) {
    const a = audio.current;
    if (!a) return;
    if (actual === c.id) {
      a.pause();
      setActual(null);
      return;
    }
    a.src = c.preview;
    setProgreso(0);
    setSegundos(0);
    a.play().then(() => setActual(c.id)).catch(() => setActual(null));
  }

  function teclaBarra(e: React.KeyboardEvent<HTMLDivElement>) {
    const a = audio.current;
    if (!a?.duration) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      a.currentTime = Math.min(a.duration, Math.max(0, a.currentTime + (e.key === "ArrowRight" ? 5 : -5)));
    }
  }

  function saltar(e: React.MouseEvent<HTMLDivElement>) {
    const a = audio.current;
    if (!a?.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  }

  return (
    <ol className="divide-y divide-borde/60 overflow-hidden rounded-2xl border border-borde bg-tinta/60">
      {canciones.map((c, i) => {
        const sonando = actual === c.id;
        return (
          <li key={c.id} className={`p-3 transition-colors ${sonando ? "bg-borde/40" : ""}`}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => alternar(c)}
                aria-label={sonando ? `Pausar ${c.titulo}` : `Escuchar ${c.titulo}`}
                className="group relative size-12 shrink-0 overflow-hidden rounded-lg bg-borde"
              >
                {c.portada && <Image src={c.portada} alt="" fill sizes="48px" className="object-cover" />}
                <span className="absolute inset-0 grid place-items-center bg-noche/50 transition-colors group-hover:bg-noche/30">
                  {sonando ? (
                    <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="#f3eedf" /></svg>
                  ) : (
                    <svg viewBox="0 0 20 20" className="size-5" aria-hidden><path d="M6 4l10 6-10 6z" fill="#f3eedf" /></svg>
                  )}
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.titulo}</p>
                <p className="truncate text-sm text-estelar">{c.album}</p>
              </div>
              {sonando ? (
                <span className="eq flex h-5 items-end gap-0.5" aria-hidden>
                  <span className="h-full" />
                  <span className="h-full" />
                  <span className="h-full" />
                </span>
              ) : (
                <span className="text-sm tabular-nums text-estelar">{i + 1}</span>
              )}
            </div>
            {sonando && (
              <div className="mt-3 flex items-center gap-3 text-xs tabular-nums text-estelar">
                <span>{mmss(segundos)}</span>
                <div
                  onClick={saltar}
                  onKeyDown={teclaBarra}
                  tabIndex={0}
                  role="slider"
                  aria-label="Avance de la canción"
                  aria-valuemin={0}
                  aria-valuemax={30}
                  aria-valuenow={Math.round(segundos)}
                  className="h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-borde"
                >
                  <div className="h-full bg-cometa" style={{ width: `${progreso * 100}%` }} />
                </div>
                <a href={c.link} target="_blank" rel="noopener noreferrer" className="hover:text-marfil">
                  Escuchar completa
                </a>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
