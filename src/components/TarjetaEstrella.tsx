import Image from "next/image";
import Link from "next/link";
import Foto3D from "./Foto3D";

export default function TarjetaEstrella({
  slug,
  nombre,
  descripcion,
  foto,
  color,
  nota,
  prioridad = false,
}: {
  slug: string;
  nombre: string;
  descripcion?: string | null;
  foto?: string | null;
  color?: string;
  nota?: string;
  /** Las primeras tarjetas de la página cargan su foto de inmediato. */
  prioridad?: boolean;
}) {
  return (
    <Link href={`/estrella/${encodeURIComponent(slug)}`} className="group block rounded-2xl outline-none">
      <Foto3D className="aspect-[4/5] rounded-2xl bg-tinta" color={color}>
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          {foto ? (
            <Image src={foto} alt="" fill sizes="(max-width: 640px) 50vw, 240px" className="object-cover" loading={prioridad ? "eager" : "lazy"} />
          ) : (
            <span className="grid size-full place-items-center text-6xl font-bold text-borde">{nombre.charAt(0)}</span>
          )}
          {color && <span className="absolute left-3 top-3 size-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />}
        </div>
      </Foto3D>
      <p className="mt-3 font-semibold leading-tight group-hover:text-orquidea">{nombre}</p>
      {descripcion && <p className="mt-0.5 line-clamp-1 text-sm text-estelar first-letter:uppercase">{descripcion}</p>}
      {nota && <p className="mt-1 text-xs text-cometa">{nota}</p>}
    </Link>
  );
}

export function EsqueletoTarjeta() {
  return (
    <div aria-hidden>
      <div className="aspect-[4/5] animate-pulse rounded-2xl bg-tinta" />
      <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-tinta" />
      <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-tinta" />
    </div>
  );
}

export function Cuadricula({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">{children}</div>;
}
