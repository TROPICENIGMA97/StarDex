import Link from "next/link";
import { CATEGORIAS, type Categoria } from "@/lib/categorias";

export interface Punto {
  slug: string;
  nombre: string;
  foto?: string;
  area: Exclude<Categoria, "otro">;
}

// Posiciones de cada estrella dentro de la constelación (porcentaje del ancho y alto)
const POSICIONES = [
  [12, 70],
  [26, 30],
  [44, 56],
  [60, 14],
  [72, 46],
  [90, 24],
  [82, 84],
];

// Constelación interactiva: cada punto es una estrella de un área distinta.
export default function Constelacion({ puntos }: { puntos: Punto[] }) {
  const lista = puntos.slice(0, POSICIONES.length);
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-xl">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        <polyline
          className="trazo"
          points={lista.map((_, i) => POSICIONES[i].join(",")).join(" ")}
          fill="none"
          stroke="#f3eedf88"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="2 3"
        />
      </svg>
      <ul>
        {lista.map((p, i) => {
          const [x, y] = POSICIONES[i];
          const color = CATEGORIAS[p.area].color;
          return (
            <li key={p.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <Link
                href={`/estrella/${encodeURIComponent(p.slug)}`}
                className="group relative flex flex-col items-center outline-none"
                aria-label={`${p.nombre}, ${CATEGORIAS[p.area].nombre}`}
              >
                <span
                  className="block size-12 overflow-hidden rounded-full border-2 bg-tinta transition-transform duration-300 group-hover:scale-125 group-focus-visible:scale-125 sm:size-16"
                  style={{ borderColor: color, boxShadow: `0 0 28px ${color}55` }}
                >
                  {p.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.foto} alt="" className="size-full object-cover grayscale transition duration-300 group-hover:grayscale-0 group-focus-visible:grayscale-0" />
                  ) : (
                    <span className="grid size-full place-items-center text-lg font-bold" style={{ color }}>
                      {p.nombre.charAt(0)}
                    </span>
                  )}
                </span>
                <span className={`pointer-events-none absolute top-full mt-2 whitespace-nowrap rounded-lg ${x > 70 ? "right-0" : x < 30 ? "left-0" : ""} bg-marfil px-3 py-1 text-center text-sm font-semibold text-noche opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                  {p.nombre}
                  <span className="block text-xs font-medium" style={{ color: "#4b4f80" }}>
                    {CATEGORIAS[p.area].nombre}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
