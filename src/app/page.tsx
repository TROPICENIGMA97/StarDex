import { connection } from "next/server";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import Constelacion, { type Punto } from "@/components/Constelacion";
import NavArea from "@/components/NavArea";
import TarjetaEstrella, { Cuadricula, EsqueletoTarjeta } from "@/components/TarjetaEstrella";
import { CATEGORIAS } from "@/lib/categorias";
import { perfilEstrella, tendencias } from "@/lib/datos";
import { AREAS, DESTACADOS } from "@/lib/destacados";

export default function Inicio() {
  return (
    <>
      <section className="grid items-center gap-6 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div>
          <h1 className="titular text-6xl sm:text-8xl lg:text-[5.5rem]">Sigue a quien te inspira.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-marfil/75">
            Cantantes, actores, deportistas, escritores, científicos y gente que va empezando. Su historia, su música y sus novedades en un solo lugar.
          </p>
          <div className="mt-8">
            <Suspense>
              <Buscador grande />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<div className="aspect-[4/3]" />}>
          <CieloDestacado />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <LoMasVisto />
      </Suspense>

      <section className="mt-20" aria-labelledby="explorar">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 id="explorar" className="titular text-4xl">Explora por área</h2>
        </div>
        <NavArea />
        <p className="mt-6 text-estelar">{CATEGORIAS.musica.lema}</p>
        <div className="mt-6">
          <Suspense fallback={<Cuadricula>{DESTACADOS.musica.map((s) => <EsqueletoTarjeta key={s} />)}</Cuadricula>}>
            <GridArea />
          </Suspense>
        </div>
      </section>
    </>
  );
}

async function CieloDestacado() {
  await connection(); // se consulta al visitar, no al compilar
  const puntos = await Promise.all(
    AREAS.map(async (area): Promise<Punto> => {
      const slug = DESTACADOS[area][0];
      const p = await perfilEstrella(slug).catch(() => null);
      return { slug, area, nombre: p?.nombre ?? slug.replace(/_/g, " "), foto: p?.foto };
    }),
  );
  return <Constelacion puntos={puntos} />;
}

async function GridArea() {
  await connection();
  const perfiles = await Promise.all(DESTACADOS.musica.map((s) => perfilEstrella(s).catch(() => null)));
  return (
    <Cuadricula>
      {perfiles.map((p, i) => (
        <TarjetaEstrella
          key={DESTACADOS.musica[i]}
          slug={p?.slug ?? DESTACADOS.musica[i]}
          nombre={p?.nombre ?? DESTACADOS.musica[i].replace(/_/g, " ")}
          descripcion={p?.descripcion}
          foto={p?.foto}
          color={CATEGORIAS.musica.color}
        />
      ))}
    </Cuadricula>
  );
}

async function LoMasVisto() {
  await connection();
  const lista = await tendencias(6);
  if (lista.length === 0) return null;
  return (
    <section className="mt-20" aria-labelledby="visto">
      <h2 id="visto" className="titular mb-6 text-4xl">Lo más visto esta semana</h2>
      <Cuadricula>
        {lista.map((t) => (
          <TarjetaEstrella
            key={t.slug}
            {...t}
            color={CATEGORIAS[t.categoria].color}
            nota={`${t.visitas.toLocaleString("es-MX")} ${t.visitas === 1 ? "visita" : "visitas"}`}
          />
        ))}
      </Cuadricula>
    </section>
  );
}
