"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Cancion } from "@/conectores/tipos";

// Reproduce los fragmentos oficiales de 30 s de Deezer, uno a la vez.
export default function ReproductorCanciones({ canciones }: { canciones: Cancion[] }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [actual, setActual] = useState<number | null>(null);
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    const a = new Audio();
    a.ontimeupdate = () => setProgreso(a.duration ? a.currentTime / a.duration : 0);
    a.onended = () => setActual(null);
    audio.current = a;
    return () => a.pause();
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
    a.play().then(() => setActual(c.id)).catch(() => setActual(null));
  }

  return (
    <ol className="space-y-2">
      {canciones.map((c, i) => {
        const sonando = actual === c.id;
        return (
          <li key={c.id} className={`flex items-center gap-3 rounded-xl border p-2 pr-4 transition ${sonando ? "border-fuchsia-400/60 bg-fuchsia-500/10" : "border-white/5 bg-white/5"}`}>
            <button
              onClick={() => alternar(c)}
              aria-label={sonando ? `Pausar ${c.titulo}` : `Escuchar ${c.titulo}`}
              className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/10"
            >
              {c.portada && <Image src={c.portada} alt="" fill sizes="48px" className="object-cover" />}
              <span className="absolute inset-0 grid place-items-center bg-black/40 text-lg">{sonando ? "❚❚" : "▶"}</span>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">
                <span className="mr-2 text-slate-500">{i + 1}</span>
                {c.titulo}
              </p>
              {sonando ? (
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-gradient-to-r from-violet-400 to-fuchsia-400" style={{ width: `${progreso * 100}%` }} />
                </div>
              ) : (
                <p className="truncate text-xs text-slate-400">{c.album}</p>
              )}
            </div>
            <a href={c.link} target="_blank" rel="noopener noreferrer" className="text-xs text-slate-400 hover:text-white">
              Completa ↗
            </a>
          </li>
        );
      })}
    </ol>
  );
}
