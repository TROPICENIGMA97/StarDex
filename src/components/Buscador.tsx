"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { ResultadoBusqueda } from "@/conectores/tipos";

// Buscador con sugerencias en vivo. Flechas para moverse, Enter para abrir, Esc para cerrar.
export default function Buscador({ grande = false }: { grande?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [texto, setTexto] = useState(useSearchParams().get("q") ?? "");
  // Las sugerencias guardan para qué texto se pidieron, así nunca se muestran las de una búsqueda anterior.
  const [resultado, setResultado] = useState<{ q: string; lista: ResultadoBusqueda[] }>({ q: "", lista: [] });
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [cargando, setCargando] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = texto.trim();
    if (q.length < 2) return; // la lista se oculta con menos de 2 letras
    const control = new AbortController();
    const espera = setTimeout(async () => {
      setCargando(true);
      try {
        const res = await fetch(`/api/sugerencias?q=${encodeURIComponent(q)}`, { signal: control.signal });
        const datos = res.ok ? await res.json() : [];
        setResultado({ q, lista: Array.isArray(datos) ? datos : [] });
        setActivo(-1);
      } catch {
        /* petición cancelada o sin conexión */
      } finally {
        setCargando(false);
      }
    }, 250);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [texto]);

  useEffect(() => {
    const cerrar = (e: MouseEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);

  const consulta = texto.trim();
  const sugerencias = resultado.q === consulta ? resultado.lista : [];
  const esperando = consulta.length >= 2 && resultado.q !== consulta;

  function ir(destino: string) {
    setAbierto(false);
    router.push(destino);
  }

  function alTeclear(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAbierto(true);
      setActivo((a) => Math.min(a + 1, sugerencias.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((a) => Math.max(a - 1, -1));
    } else if (e.key === "Escape") {
      setAbierto(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const elegida = sugerencias[activo];
      if (elegida) ir(`/estrella/${encodeURIComponent(elegida.slug)}`);
      else if (texto.trim()) ir(`/buscar?q=${encodeURIComponent(texto.trim())}`);
    }
  }

  const mostrar = abierto && consulta.length >= 2;

  return (
    <div ref={contenedor} className={`relative ${grande ? "w-full max-w-xl" : "w-full sm:max-w-sm"}`}>
      <label htmlFor={`${id}-entrada`} className="sr-only">
        Buscar a una persona
      </label>
      <svg aria-hidden viewBox="0 0 20 20" className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-estelar ${grande ? "size-5" : "size-4"}`}>
        <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M13 13l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        id={`${id}-entrada`}
        role="combobox"
        aria-expanded={mostrar}
        aria-controls={`${id}-lista`}
        aria-activedescendant={activo >= 0 ? `${id}-op-${activo}` : undefined}
        autoComplete="off"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setActivo(-1);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={alTeclear}
        placeholder={grande ? "Escribe un nombre: Frida Kahlo, Messi, Marie Curie…" : "Buscar a alguien"}
        className={`w-full rounded-2xl border border-borde bg-tinta/80 pl-11 pr-4 text-marfil placeholder:text-estelar/80 outline-none transition-colors focus:border-orquidea ${
          grande ? "py-4 text-lg" : "py-2 text-sm"
        }`}
      />
      {mostrar && (
        <ul
          id={`${id}-lista`}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-borde bg-tinta shadow-2xl shadow-black/40"
        >
          {(cargando || esperando) && sugerencias.length === 0 && <li className="px-4 py-3 text-sm text-estelar">Buscando…</li>}
          {!cargando && !esperando && sugerencias.length === 0 && (
            <li className="px-4 py-3 text-sm text-estelar">Sin coincidencias. Prueba con el nombre completo.</li>
          )}
          {sugerencias.map((s, i) => (
            <li
              key={s.slug}
              id={`${id}-op-${i}`}
              role="option"
              aria-selected={i === activo}
              onMouseEnter={() => setActivo(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                ir(`/estrella/${encodeURIComponent(s.slug)}`);
              }}
              className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${i === activo ? "bg-borde/70" : ""}`}
            >
              <span className="size-9 shrink-0 overflow-hidden rounded-full bg-borde">
                {s.foto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.foto} alt="" className="size-full object-cover" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{s.nombre}</span>
                {s.descripcion && <span className="block truncate text-xs text-estelar first-letter:uppercase">{s.descripcion}</span>}
              </span>
            </li>
          ))}
          {texto.trim() && (
            <li
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                ir(`/buscar?q=${encodeURIComponent(texto.trim())}`);
              }}
              className="cursor-pointer border-t border-borde px-4 py-2.5 text-sm text-orquidea hover:bg-borde/50"
            >
              Ver todos los resultados de “{texto.trim()}”
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
