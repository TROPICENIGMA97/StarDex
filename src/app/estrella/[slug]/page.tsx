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
import { edad, formatearFecha, type DatosWikidata } from "@/conectores/wikidata";
import { equiposConcordantes } from "@/lib/equipos";
import type { Deportista } from "@/conectores/thesportsdb";
import GaleriaVideos from "@/components/GaleriaVideos";
import { areaDestacada } from "@/lib/destacados";
import { datosWikidata, deportista, escenasDe, jugadasDe, musicaDe, perfilEstrella, registrarVisita } from "@/lib/datos";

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

  // Wikidata dice quién es exactamente esta persona (fechas, equipos, premios y su ID en Deezer).
  const datos = perfil.qid ? await datosWikidata(perfil.qid) : null;
  // StarDex es de personas: una canción, una película o un país no tiene perfil aquí.
  if (datos && !datos.esPersona) notFound();

  // La descripción de Wikipedia manda. Si Wikidata trae el ID de Deezer, esa música es suya sin duda;
  // si no, se busca por nombre solo donde es normal tener discografía.
  // Las personas destacadas siempre muestran el área donde aparecen en Explorar.
  const destacada = areaDestacada(slug);
  const base = destacada ?? inferirCategoria(perfil.descripcion, false);
  const nacimiento = datos?.nacimiento?.precision === 11 ? datos.nacimiento.iso : undefined;
  const [encontrada, atleta, escenas, jugadas] = await Promise.all([
    datos?.ids.deezer
      ? musicaDe(perfil.nombre, datos.ids.deezer)
      : puedeTenerMusica(base)
        ? musicaDe(perfil.nombre)
        : null,
    base === "deporte" ? deportista(perfil.nombre, nacimiento) : null,
    // Escenas solo para gente de cine, por su ID exacto de TMDB; jugadas solo para deportistas.
    base === "cine" && datos?.ids.tmdb ? escenasDe(datos.ids.tmdb, perfil.nombre) : [],
    base === "deporte" ? jugadasDe(perfil.nombre) : [],
  ]);
  const musica = encontrada && (datos?.ids.deezer || mostrarMusica(base, encontrada.fans)) ? encontrada : null;
  const categoria = destacada ?? inferirCategoria(perfil.descripcion, Boolean(musica?.canciones.length));
  const info = CATEGORIAS[categoria];

  // Contar visitas pasa en cada petición: se marca como dinámico antes de usar after() y la fecha de hoy
  await connection();
  const hoy = new Date();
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
  const trayectoria = atleta?.bio || (datos?.equipos.length ?? 0) > 0 ? <Trayectoria atleta={atleta} datos={datos} /> : null;
  if (trayectoria) pestanas.unshift({ titulo: "Trayectoria", contenido: trayectoria });
  if (jugadas.length > 0) {
    pestanas.unshift({
      titulo: "Jugadas",
      contenido: (
        <div>
          <p className="mb-6 text-estelar">Sus mejores jugadas y momentos, en videos de YouTube.</p>
          <GaleriaVideos videos={jugadas.map((v) => ({ youtube: v.id, titulo: v.titulo, detalle: v.canal }))} />
        </div>
      ),
    });
  }
  if (escenas.length > 0) {
    pestanas.unshift({
      titulo: "Escenas",
      contenido: (
        <div>
          <p className="mb-6 text-estelar">Escenas y tráilers oficiales de sus películas más vistas.</p>
          <GaleriaVideos
            videos={escenas.map((e) => ({
              youtube: e.youtube,
              titulo: e.pelicula,
              detalle: [e.anio, e.titulo].filter(Boolean).join(" · "),
              etiqueta: e.tipo,
            }))}
          />
          <p className="mt-8 text-sm text-estelar">
            Películas y videos de{" "}
            <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
              TMDB
            </a>
            . This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      ),
    });
  }
  if (datos && datos.premios.length > 0) pestanas.push({ titulo: "Premios", contenido: <Premios datos={datos} /> });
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

      {datos && <FichaDatos datos={datos} atleta={atleta} hoy={hoy} conDescripcion={Boolean(perfil.descripcion)} />}

      <div className="mt-14">
        <Pestanas pestanas={pestanas} />
      </div>
    </article>
  );
}

/** Datos clave de Wikidata (y de TheSportsDB para deportistas). */
function FichaDatos({
  datos,
  atleta,
  hoy,
  conDescripcion,
}: {
  datos: DatosWikidata;
  atleta: Deportista | null;
  hoy: Date;
  conDescripcion: boolean;
}) {
  const filas: [string, string][] = [];
  if (datos.nacimiento) {
    const anios = !datos.fallecimiento ? edad(datos.nacimiento, hoy) : undefined;
    const lugar = datos.lugarNacimiento ? `, ${datos.lugarNacimiento}` : "";
    filas.push(["Nació", `${formatearFecha(datos.nacimiento)}${lugar}${anios !== undefined ? ` (${anios} años)` : ""}`]);
  }
  if (datos.fallecimiento) {
    const anios = datos.nacimiento ? edad(datos.nacimiento, new Date(datos.fallecimiento.iso)) : undefined;
    filas.push(["Murió", `${formatearFecha(datos.fallecimiento)}${anios !== undefined ? ` (a los ${anios} años)` : ""}`]);
  }
  if (datos.nacionalidades.length) filas.push(["Nacionalidad", datos.nacionalidades.slice(0, 3).join(", ")]);
  // Wikidata nombra las ocupaciones en masculino genérico ("físico"); la descripción de Wikipedia ya lo dice bien.
  if (!conDescripcion && datos.ocupaciones.length) filas.push(["Ocupación", datos.ocupaciones.slice(0, 4).join(", ")]);
  if (atleta?.deporte) filas.push(["Deporte", atleta.deporte]);
  // Wikidata da la posición en español; TheSportsDB solo en inglés.
  const posicion = datos.posiciones[0] ?? atleta?.posicion;
  if (posicion) filas.push(["Posición", posicion]);
  if (atleta?.equipo) filas.push(["Equipo actual", atleta.equipo]);
  if (datos.estatura) filas.push(["Estatura", `${datos.estatura.toFixed(2)} m`]);
  if (filas.length === 0) return null;

  return (
    <section aria-label="Datos clave" className="mt-12 rounded-3xl border border-borde bg-tinta/50 p-6 sm:p-8">
      <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt className="text-sm text-estelar">{etiqueta}</dt>
            <dd className="mt-1 font-medium first-letter:uppercase">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-xs text-estelar">
        Datos de{" "}
        <a href={`https://www.wikidata.org/wiki/${datos.qid}`} target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
          Wikidata
        </a>
        {atleta && (
          <>
            {" "}y{" "}
            <a href={atleta.enlace} target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
              TheSportsDB
            </a>
          </>
        )}
        .
      </p>
    </section>
  );
}

/** Equipos por año (Wikidata) y biografía deportiva larga (TheSportsDB). */
function Trayectoria({ atleta, datos }: { atleta: Deportista | null; datos: DatosWikidata | null }) {
  const equipos = equiposConcordantes(datos?.equipos ?? [], atleta?.equipo);
  const parrafos = atleta?.bio?.split(/\n+/).filter(Boolean) ?? [];
  return (
    <div className="grid max-w-5xl gap-12 lg:grid-cols-[1fr_18rem]">
      {parrafos.length > 0 && (
        <div>
          {atleta?.idiomaBio === "en" && <p className="mb-4 text-sm text-cometa">Biografía en inglés: es la versión más actualizada que hay.</p>}
          {parrafos.map((p, i) => (
            <p key={i} className={i === 0 ? "text-xl leading-relaxed text-marfil" : "mt-5 leading-relaxed text-marfil/80"}>
              {p}
            </p>
          ))}
          <p className="mt-8 text-sm text-estelar">
            Texto de{" "}
            <a href={atleta?.enlace} target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
              TheSportsDB
            </a>
            .
          </p>
        </div>
      )}
      {equipos.length > 0 && (
        <div>
          <h2 className="font-semibold">Equipos</h2>
          <ol className="mt-4 space-y-3 border-l border-borde pl-5">
            {equipos.map((e, i) => (
              <li key={`${e.nombre}-${i}`} className="relative">
                <span className="absolute -left-[1.6rem] top-1.5 size-2.5 rounded-full bg-cometa" aria-hidden />
                <p className="font-medium first-letter:uppercase">{e.nombre}</p>
                {e.periodo && <p className="text-sm tabular-nums text-estelar">{e.periodo}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function Premios({ datos }: { datos: DatosWikidata }) {
  const resto = datos.premiosTotal - datos.premios.length;
  return (
    <div className="max-w-2xl">
      <ul className="grid gap-3 sm:grid-cols-2">
        {datos.premios.map((p) => (
          <li key={p} className="flex items-start gap-3 rounded-2xl border border-borde bg-tinta/50 p-4">
            <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-cometa" aria-hidden>
              <path d="M10 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L10 14.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" fill="currentColor" />
            </svg>
            <span className="first-letter:uppercase">{p}</span>
          </li>
        ))}
      </ul>
      {resto > 0 && <p className="mt-4 text-estelar">Y {resto} reconocimientos más.</p>}
      <p className="mt-8 text-sm text-estelar">
        Lista de{" "}
        <a href={`https://www.wikidata.org/wiki/${datos.qid}#P166`} target="_blank" rel="noopener noreferrer" className="underline decoration-borde underline-offset-4 hover:text-marfil">
          Wikidata
        </a>
        .
      </p>
    </div>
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
