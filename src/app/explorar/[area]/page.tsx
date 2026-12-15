import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import NavArea from "@/components/NavArea";
import TarjetaEstrella, { Cuadricula, EsqueletoTarjeta } from "@/components/TarjetaEstrella";
import { CATEGORIAS } from "@/lib/categorias";
import { perfilEstrella } from "@/lib/datos";
import { DESTACADOS, esArea } from "@/lib/destacados";

type Params = PageProps<"/explorar/[area]">["params"];

export default function ExplorarPage({ params }: PageProps<"/explorar/[area]">) {
  return (
    <section className="pt-12">
      <Suspense fallback={<Esqueleto />}>
        <Area params={params} />
      </Suspense>
    </section>
  );
}

async function Area({ params }: { params: Params }) {
  const { area } = await params;
  if (!esArea(area)) notFound();
  await connection();
  const info = CATEGORIAS[area];
  const perfiles = await Promise.all(DESTACADOS[area].map((s) => perfilEstrella(s).catch(() => null)));

  return (
    <>
      <h1 className="titular text-5xl sm:text-7xl">{info.nombre}</h1>
      <p className="mt-3 text-lg text-marfil/75">{info.lema}</p>
      <div className="mt-8">
        <NavArea actual={area} />
      </div>
      <div className="mt-10">
        <Cuadricula>
          {perfiles.map((p, i) => (
            <TarjetaEstrella
              key={DESTACADOS[area][i]}
              slug={p?.slug ?? DESTACADOS[area][i]}
              nombre={p?.nombre ?? DESTACADOS[area][i].replace(/_/g, " ")}
              descripcion={p?.descripcion}
              foto={p?.foto}
              color={info.color}
              prioridad={i < 4}
            />
          ))}
        </Cuadricula>
      </div>
    </>
  );
}

function Esqueleto() {
  return (
    <>
      <div className="h-16 w-64 animate-pulse rounded-xl bg-tinta" />
      <div className="mt-16">
        <Cuadricula>
          {Array.from({ length: 6 }, (_, i) => (
            <EsqueletoTarjeta key={i} />
          ))}
        </Cuadricula>
      </div>
    </>
  );
}
