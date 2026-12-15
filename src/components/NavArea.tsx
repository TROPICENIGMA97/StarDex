import Link from "next/link";
import { CATEGORIAS } from "@/lib/categorias";
import { AREAS } from "@/lib/destacados";

// Pestañas de áreas. Se renderizan como enlaces para que cada área tenga su propia URL.
export default function NavArea({ actual }: { actual?: string }) {
  return (
    <nav aria-label="Áreas" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex w-max gap-2">
        {AREAS.map((a) => {
          const info = CATEGORIAS[a];
          const activo = a === actual;
          return (
            <li key={a}>
              <Link
                href={`/explorar/${a}`}
                aria-current={activo ? "page" : undefined}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  activo ? "border-transparent bg-marfil text-noche" : "border-borde text-marfil/85 hover:border-marfil/60"
                }`}
              >
                <span className="size-2 rounded-full" style={{ background: info.color }} />
                {info.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
