"use client";
import Image from "next/image";
import { useState } from "react";

export interface VideoGaleria {
  youtube: string;
  titulo: string;
  /** Línea secundaria: película y año, o canal */
  detalle?: string;
  etiqueta?: string;
}

// Muestra miniaturas; YouTube solo se carga al dar clic (más rápido y sin rastreo hasta entonces).
export default function GaleriaVideos({ videos }: { videos: VideoGaleria[] }) {
  const [activo, setActivo] = useState<string | null>(null);
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((v) => (
        <li key={v.youtube}>
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-tinta">
            {activo === v.youtube ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1&rel=0`}
                title={v.titulo}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 size-full"
              />
            ) : (
              <button
                onClick={() => setActivo(v.youtube)}
                aria-label={`Reproducir: ${v.titulo}`}
                className="group absolute inset-0 size-full"
              >
                <Image
                  src={`https://i.ytimg.com/vi/${v.youtube}/hqdefault.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 360px"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-noche/80 to-transparent" />
                <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-marfil/90 text-noche transition-transform group-hover:scale-110">
                  <svg viewBox="0 0 20 20" className="ml-1 size-6" aria-hidden>
                    <path d="M6 4l10 6-10 6z" fill="currentColor" />
                  </svg>
                </span>
                {v.etiqueta && (
                  <span className="absolute left-3 top-3 rounded-full bg-noche/80 px-2.5 py-1 text-xs font-medium text-marfil backdrop-blur">
                    {v.etiqueta}
                  </span>
                )}
              </button>
            )}
          </div>
          <p className="mt-3 line-clamp-2 font-semibold leading-snug">{v.titulo}</p>
          {v.detalle && <p className="mt-0.5 text-sm text-estelar">{v.detalle}</p>}
        </li>
      ))}
    </ul>
  );
}
