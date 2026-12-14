import type { Metadata } from "next";
import { Suspense } from "react";
import TarjetaEstrella from "@/components/TarjetaEstrella";
import { buscarEstrellas } from "@/lib/datos";

export const metadata: Metadata = { title: "Buscar" };

export default function BuscarPage({ searchParams }: PageProps<"/buscar">) {
  return (
    <section className="pt-10">
      <Suspense fallback={<p className="text-slate-400">Buscando…</p>}>
        <Resultados searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Resultados({ searchParams }: { searchParams: PageProps<"/buscar">["searchParams"] }) {
  const { q } = await searchParams;
  const consulta = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  if (!consulta) return <p className="text-slate-400">Escribe un nombre en el buscador.</p>;

  let resultados: Awaited<ReturnType<typeof buscarEstrellas>> = [];
  let fallo = false;
  try {
    resultados = await buscarEstrellas(consulta);
  } catch {
    fallo = true;
  }

  return (
    <>
      <h1 className="mb-6 text-2xl font-black">
        Resultados para <span className="text-violet-300">“{consulta}”</span>
      </h1>
      {fallo && <p className="text-rose-300">No pudimos conectar con Wikipedia. Intenta de nuevo en un momento.</p>}
      {!fallo && resultados.length === 0 && <p className="text-slate-400">No encontramos a nadie con ese nombre.</p>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {resultados.map((r) => (
          <TarjetaEstrella key={r.slug} {...r} />
        ))}
      </div>
    </>
  );
}
