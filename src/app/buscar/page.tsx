import type { Metadata } from "next";
import { Suspense } from "react";
import TarjetaEstrella, { Cuadricula, EsqueletoTarjeta } from "@/components/TarjetaEstrella";
import { buscarEstrellas, perfilEstrella } from "@/lib/datos";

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
  const consulta = ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 100);
  if (!consulta) return <p className="text-lg text-estelar">Escribe un nombre en el buscador de arriba.</p>;

  let resultados: Awaited<ReturnType<typeof buscarEstrellas>> = [];
  let fallo = false;
  try {
    const encontrados = await buscarEstrellas(consulta);
    // La búsqueda solo trae miniaturas diminutas; cada perfil (en caché) trae la foto nítida.
    resultados = await Promise.all(
      encontrados.map(async (r) => {
        const perfil = await perfilEstrella(r.slug).catch(() => null);
        return { ...r, foto: perfil?.foto ?? r.foto };
      }),
    );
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
        {resultados.map((r, i) => (
          <TarjetaEstrella key={r.slug} {...r} prioridad={i < 4} />
        ))}
      </Cuadricula>
    </>
  );
}
