import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { Suspense } from "react";
import AccionesEstrella from "@/components/AccionesEstrella";
import Foto3D from "@/components/Foto3D";
import Pestanas from "@/components/Pestanas";
import ReproductorCanciones from "@/components/ReproductorCanciones";
import { CATEGORIAS, inferirCategoria, mostrarMusica, puedeTenerMusica } from "@/lib/categorias";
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

  // La descripción de Wikipedia manda; Deezer solo se consulta si la persona puede tener discografía.
  const base = inferirCategoria(perfil.descripcion, false);
  const encontrada = puedeTenerMusica(base) ? await musicaDe(perfil.nombre) : null;
  const musica = encontrada && mostrarMusica(base, encontrada.fans) ? encontrada : null;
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

  const [entrada, ...resto] = perfil.bio.split(/\n+/).filter(Boolean);

  const biografia = (
    <div className="max-w-2xl">
      <p className="text-xl leading-relaxed text-marfil">{entrada}</p>
      {resto.map((p, i) => (
        <p key={i} className="mt-5 leading-relaxed text-marfil/80">
          {p}
        </p>
      ))}
      <p className="mt-8 text-sm text-estelar">
        Texto de{" "}
        <a href={perfil.urlFuente} target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
          Wikipedia
        </a>
        , con licencia CC BY-SA 4.0.
      </p>
    </div>
  );

  const pestanas = [{ titulo: "Biografía", contenido: biografia }];
  if (musica && musica.canciones.length > 0) {
    pestanas.unshift({
      titulo: "Música",
      contenido: (
        <div className="max-w-2xl">
          <p className="mb-5 text-estelar">Sus canciones más escuchadas. Cada una suena 30 segundos, el fragmento oficial de Deezer.</p>
          <ReproductorCanciones canciones={musica.canciones} />
        </div>
      ),
    });
  }

  return (
    <article className="pt-10">
      <header className="flex flex-col gap-8 sm:flex-row sm:items-end">
        <div className="w-48 shrink-0 sm:w-60">
          <Foto3D className="aspect-[4/5] rounded-3xl bg-tinta" color={info.color} intensidad={18}>
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              {perfil.foto ? (
                <Image src={perfil.foto} alt={perfil.nombre} fill sizes="240px" className="object-cover" priority />
              ) : (
                <span className="grid size-full place-items-center text-8xl font-bold text-borde">{perfil.nombre.charAt(0)}</span>
              )}
            </div>
          </Foto3D>
        </div>
        <div className="flex-1">
          {categoria !== "otro" ? (
            <Link href={`/explorar/${categoria}`} className="inline-flex items-center gap-2 text-sm font-medium text-marfil/80 hover:text-marfil">
              <span className="size-2 rounded-full" style={{ background: info.color }} />
              {info.nombre}
            </Link>
          ) : null}
          <h1 className="titular mt-3 text-5xl sm:text-7xl">{perfil.nombre}</h1>
          {perfil.descripcion && <p className="mt-3 text-lg text-marfil/75 first-letter:uppercase">{perfil.descripcion}</p>}
          {musica && <p className="mt-1 text-sm text-estelar">{musica.fans.toLocaleString("es-MX")} fans en Deezer</p>}
          <div className="mt-6">
            <AccionesEstrella estrella={{ slug: perfil.slug, nombre: perfil.nombre, descripcion: perfil.descripcion, foto: perfil.foto }} />
          </div>
        </div>
      </header>

      <div className="mt-14">
        <Pestanas pestanas={pestanas} />
      </div>
    </article>
  );
}

function EsqueletoPerfil() {
  return (
    <div className="pt-10" aria-label="Cargando perfil">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end">
        <div className="aspect-[4/5] w-48 animate-pulse rounded-3xl bg-tinta sm:w-60" />
        <div className="flex-1 space-y-4">
          <div className="h-14 w-2/3 animate-pulse rounded-xl bg-tinta" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-tinta" />
        </div>
      </div>
      <div className="mt-14 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-4 max-w-2xl animate-pulse rounded bg-tinta" />
        ))}
      </div>
    </div>
  );
}
