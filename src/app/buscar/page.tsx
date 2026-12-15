import type { Metadata } from "next";
import { Suspense } from "react";
import TarjetaEstrella, { Cuadricula, EsqueletoTarjeta } from "@/components/TarjetaEstrella";
import { buscarEstrellas } from "@/lib/datos";

export const metadata: Metadata = { title: "Buscar" };

export default function BuscarPage({ searchParams }: PageProps<"/buscar">) {
  return (
    <section className="pt-12">
      <Suspense
        fallback={
          <Cuadricula>
            {Array.from({ length: 6 }, (_, i) => (
              <EsqueletoTarjeta key={i} />
            ))}
          </Cuadricula>
        }
      >
        <Resultados searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<"/buscar">["searchParams"] }) {
  const { q } = await searchParams;
  const consulta = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  if (!consulta) return <p className="text-lg text-estelar">Escribe un nombre en el buscador de arriba.</p>;

  let resultados: Awaited<ReturnType<typeof buscarEstrellas>> = [];
  let fallo = false;
  try {
    resultados = await buscarEstrellas(consulta);
  } catch {
    fallo = true;
  }

  return (
    <>
      <h1 className="titular mb-10 text-4xl sm:text-6xl">“{consulta}”</h1>
      {fallo && <p className="text-lg text-[#ff9d7a]">Wikipedia no respondió. Vuelve a intentarlo en unos segundos.</p>}
      {!fallo && resultados.length === 0 && (
        <p className="text-lg text-estelar">No hay nadie con ese nombre. Revisa la ortografía o usa el nombre completo.</p>
      )}
      <Cuadricula>
        {resultados.map((r) => (
          <TarjetaEstrella key={r.slug} {...r} />
        ))}
      </Cuadricula>
    </>
  );
}
