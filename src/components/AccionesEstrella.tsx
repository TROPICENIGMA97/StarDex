"use client";
import { useRef, useState } from "react";
import { useSeguidos, type Seguido } from "@/lib/seguidos";

export default function AccionesEstrella({ estrella }: { estrella: Seguido }) {
  const { sigue, alternar } = useSeguidos();
  const siguiendo = sigue(estrella.slug);
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  function avisar(texto: string) {
    setAviso(texto);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso(null), 2200);
  }

  async function compartir() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${estrella.nombre} en StarDex`, url });
      } else {
        await navigator.clipboard.writeText(url);
        avisar("Enlace copiado");
      }
    } catch {
      /* el usuario canceló */
    }
  }

  return (
    <div className="relative flex items-center gap-2">
      <button
        onClick={() => {
          alternar(estrella);
          avisar(siguiendo ? `Dejaste de seguir a ${estrella.nombre}` : `Ahora sigues a ${estrella.nombre}`);
        }}
        aria-pressed={siguiendo}
        className={`rounded-full px-6 py-2.5 font-semibold transition-colors ${
          siguiendo
            ? "border border-orquidea/60 bg-transparent text-orquidea hover:bg-orquidea/10"
            : "bg-orquidea text-noche hover:bg-[#d9a8ff]"
        }`}
      >
        {siguiendo ? "Siguiendo" : "Seguir"}
      </button>
      <button
        onClick={compartir}
        aria-label="Compartir perfil"
        className="grid size-11 place-items-center rounded-full border border-borde text-estelar transition-colors hover:border-marfil hover:text-marfil"
      >
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
          <path d="M10 3v10M6 7l4-4 4 4M4 12v4h12v-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p
        role="status"
        className={`pointer-events-none absolute left-0 top-full z-20 mt-3 w-max max-w-[80vw] rounded-xl bg-marfil px-4 py-2 text-sm font-medium text-noche shadow-lg transition-opacity ${
          aviso ? "opacity-100" : "opacity-0"
        }`}
      >
        {aviso}
      </p>
    </div>
  );
}
