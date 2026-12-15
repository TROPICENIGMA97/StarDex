"use client";
import Link from "next/link";
import TarjetaEstrella, { Cuadricula } from "@/components/TarjetaEstrella";
import { useSeguidos } from "@/lib/seguidos";

export default function ListaSeguidos() {
  const { lista, alternar } = useSeguidos();

  if (lista.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-borde p-10 text-center">
        <p className="text-lg">Todavía no sigues a nadie.</p>
        <p className="mt-2 text-estelar">Abre el perfil de alguien que te inspire y pulsa “Seguir”.</p>
        <Link href="/explorar/musica" className="mt-6 inline-block rounded-full bg-orquidea px-6 py-2.5 font-semibold text-noche">
          Explorar estrellas
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <p className="mb-6 text-estelar">
        Sigues a {lista.length} {lista.length === 1 ? "persona" : "personas"}.
      </p>
      <Cuadricula>
        {lista.map((s, i) => (
          <div key={s.slug} className="relative">
            <TarjetaEstrella {...s} prioridad={i < 4} />
            <button
              onClick={() => alternar(s)}
              aria-label={`Dejar de seguir a ${s.nombre}`}
              className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-noche/80 text-marfil backdrop-blur hover:bg-noche"
            >
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden>
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ))}
      </Cuadricula>
    </div>
  );
}
