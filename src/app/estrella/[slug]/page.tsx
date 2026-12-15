import Image from "next/image";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { Suspense } from "react";
import ReproductorCanciones from "@/components/ReproductorCanciones";
import { CATEGORIAS, inferirCategoria } from "@/lib/categorias";
import { musicaDe, perfilEstrella, registrarVisita } from "@/lib/datos";

type Params = PageProps<"/estrella/[slug]">["params"];

export default function EstrellaPage({ params }: PageProps<"/estrella/[slug]">) {
  return (
    <Suspense fallback={<EsqueletoPerfil />}>
      <Perfil params={params} />
    </Suspense>
  );
}

async function Perfil({ params }: { params: Params }) {
  const slug = decodeURIComponent((await params).slug);
  const perfil = await perfilEstrella(slug).catch(() => null);
  if (!perfil) notFound();

  const musica = await musicaDe(perfil.nombre);
  const categoria = inferirCategoria(perfil.descripcion, Boolean(musica?.canciones.length));
  const info = CATEGORIAS[categoria];

  // Contar visitas pasa en cada petición: se marca como dinámico antes de usar after()
  await connection();
  // Cuenta la visita después de responder, sin hacer esperar al usuario
  after(() =>
    registrarVisita({
      slug: perfil.slug,
      nombre: perfil.nombre,
      descripcion: perfil.descripcion,
      foto: perfil.foto,
      categoria,
      deezerId: musica?.id,
    }).catch(() => {}),
  );

  const parrafos = perfil.bio.split(/\n+/).filter(Boolean);

  return (
    <article className="pt-8">
      <header className="relative overflow-hidden rounded-3xl border border-white/10">
        {perfil.foto && (
          <Image src={perfil.foto} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-30 blur-2xl" priority />
        )}
        <div className="relative flex flex-col items-center gap-6 bg-gradient-to-b from-transparent to-[#070712] p-6 sm:flex-row sm:items-end sm:p-10">
          <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-3xl border-4 border-white/10 bg-white/5 shadow-2xl sm:h-56 sm:w-56">
            {perfil.foto ? (
              <Image src={perfil.foto} alt={perfil.nombre} fill sizes="224px" className="object-cover" priority />
            ) : (
              <span className="grid h-full place-items-center text-7xl font-black text-white/30">{perfil.nombre.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <span className={`inline-block rounded-full bg-gradient-to-r ${info.color} px-3 py-1 text-xs font-bold text-white`}>
              {info.emoji} {info.nombre}
            </span>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">{perfil.nombre}</h1>
            {perfil.descripcion && <p className="mt-2 text-lg text-slate-300 first-letter:uppercase">{perfil.descripcion}</p>}
            {musica && (
              <p className="mt-1 text-sm text-fuchsia-300">{musica.fans.toLocaleString("es-MX")} fans en Deezer</p>
            )}
          </div>
          <button
            disabled
            title="Disponible en la siguiente fase"
            className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 font-bold opacity-60"
          >
            + Seguir · pronto
          </button>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <section>
          <h2 className="mb-4 text-xl font-black">Biografía</h2>
          <div className="space-y-4 leading-relaxed text-slate-300">
            {parrafos.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-500">
            Fuente:{" "}
            <a href={perfil.urlFuente} target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-300">
              Wikipedia
            </a>{" "}
            · Texto bajo licencia CC BY-SA 4.0
          </p>
        </section>

        {musica && musica.canciones.length > 0 && (
          <aside>
            <h2 className="mb-4 text-xl font-black">🎵 Sus canciones más escuchadas</h2>
            <ReproductorCanciones canciones={musica.canciones} />
            <a href={musica.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-slate-400 hover:text-white">
              Fragmentos oficiales de 30 s · Ver en Deezer ↗
            </a>
          </aside>
        )}
      </div>
    </article>
  );
}

function EsqueletoPerfil() {
  return (
    <div className="pt-8">
      <div className="h-72 animate-pulse rounded-3xl bg-white/5" />
      <div className="mt-10 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-white/5" />
        ))}
      </div>
    </div>
  );
}
