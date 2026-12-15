"use client";
import { useId, useState } from "react";

// Pestañas accesibles: flechas izquierda/derecha para cambiar.
export default function Pestanas({ pestanas }: { pestanas: { titulo: string; contenido: React.ReactNode }[] }) {
  const id = useId();
  const [activa, setActiva] = useState(0);

  function teclas(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const sig = (activa + (e.key === "ArrowRight" ? 1 : -1) + pestanas.length) % pestanas.length;
    setActiva(sig);
    document.getElementById(`${id}-tab-${sig}`)?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Secciones del perfil" onKeyDown={teclas} className="-mx-4 flex gap-6 overflow-x-auto border-b border-borde px-4 sm:mx-0 sm:px-0">
        {pestanas.map((p, i) => (
          <button
            key={p.titulo}
            id={`${id}-tab-${i}`}
            role="tab"
            aria-selected={i === activa}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === activa ? 0 : -1}
            onClick={() => setActiva(i)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 pb-3 text-lg font-semibold transition-colors ${
              i === activa ? "border-cometa text-marfil" : "border-transparent text-estelar hover:text-marfil"
            }`}
          >
            {p.titulo}
          </button>
        ))}
      </div>
      {pestanas.map((p, i) => (
        <div key={p.titulo} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== activa} className="pt-8">
          {p.contenido}
        </div>
      ))}
    </div>
  );
}
