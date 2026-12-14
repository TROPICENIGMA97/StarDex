import Image from "next/image";
import Link from "next/link";

export default function TarjetaEstrella({
  slug,
  nombre,
  descripcion,
  foto,
  extra,
}: {
  slug: string;
  nombre: string;
  descripcion?: string | null;
  foto?: string | null;
  extra?: React.ReactNode;
}) {
  return (
    <Link
      href={`/estrella/${encodeURIComponent(slug)}`}
      className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-xl hover:shadow-violet-900/30"
    >
      <div className="relative aspect-[4/5] bg-gradient-to-br from-violet-900/60 to-fuchsia-900/40">
        {foto ? (
          <Image src={foto} alt={nombre} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-5xl font-black text-white/30">{nombre.charAt(0)}</span>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10">
          <p className="font-bold leading-tight">{nombre}</p>
          {descripcion && <p className="line-clamp-1 text-xs text-slate-300 first-letter:uppercase">{descripcion}</p>}
          {extra}
        </div>
      </div>
    </Link>
  );
}
