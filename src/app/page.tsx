import { connection } from "next/server";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import TarjetaEstrella from "@/components/TarjetaEstrella";
import { CATEGORIAS, type Categoria } from "@/lib/categorias";
import { perfilEstrella, tendencias } from "@/lib/datos";

// Una estrella por área para que se vea la variedad desde el inicio
const DESTACADOS = [
  "Shakira",
  "Lionel_Messi",
  "Guillermo_del_Toro",
  "Gabriel_García_Márquez",
  "Marie_Curie",
  "Frida_Kahlo",
  "Ada_Lovelace",
  "Natalia_Lafourcade",
];

export default function Inicio() {
  return (
    <>
      <section className="py-16 text-center sm:py-24">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-violet-300">Tu red de inspiración</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
          Descubre y sigue a quien{" "}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">te inspira</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-slate-400">
          Cantantes, actores, deportistas, escritores, científicos y talento que va empezando. Su historia, su música y sus novedades en un solo lugar.
        </p>
        <div className="mt-10">
          <Suspense>
            <Buscador />
          </Suspense>
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {(Object.keys(CATEGORIAS) as Categoria[])
            .filter((c) => c !== "otro")
            .map((c) => (
              <li key={c} className={`rounded-full bg-gradient-to-r ${CATEGORIAS[c].color} p-px`}>
                <span className="block rounded-full bg-[#0d0d1a] px-4 py-1.5 text-sm">
                  {CATEGORIAS[c].emoji} {CATEGORIAS[c].nombre}
                </span>
              </li>
            ))}
          <li className="rounded-full border border-dashed border-amber-300/50 px-4 py-1.5 text-sm text-amber-200">🚀 Estrellas en ascenso · pronto</li>
        </ul>
      </section>

      <Suspense fallback={null}>
        <Tendencias />
      </Suspense>

      <section>
        <h2 className="mb-5 text-2xl font-black">✨ Destacados</h2>
        <Suspense fallback={<Cuadricula>{DESTACADOS.map((s) => <Esqueleto key={s} />)}</Cuadricula>}>
          <Destacados />
        </Suspense>
      </section>
    </>
  );
}

async function Destacados() {
  await connection(); // se consulta al visitar, no al compilar
  const perfiles = await Promise.all(DESTACADOS.map((s) => perfilEstrella(s).catch(() => null)));
  return (
    <Cuadricula>
      {perfiles.map((p, i) =>
        p ? (
          <TarjetaEstrella key={p.slug} slug={p.slug} nombre={p.nombre} descripcion={p.descripcion} foto={p.foto} />
        ) : (
          <TarjetaEstrella key={DESTACADOS[i]} slug={DESTACADOS[i]} nombre={DESTACADOS[i].replace(/_/g, " ")} />
        ),
      )}
    </Cuadricula>
  );
}

async function Tendencias() {
  await connection();
  const lista = await tendencias();
  if (lista.length === 0) return null;
  return (
    <section className="mb-14">
      <h2 className="mb-5 text-2xl font-black">🔥 Lo más visto en StarDex</h2>
      <Cuadricula>
        {lista.map((t) => (
          <TarjetaEstrella
            key={t.slug}
            {...t}
            extra={<p className="mt-1 text-xs text-fuchsia-300">{CATEGORIAS[t.categoria].emoji} {t.visitas} visitas</p>}
          />
        ))}
      </Cuadricula>
    </section>
  );
}

function Cuadricula({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{children}</div>;
}

function Esqueleto() {
  return <div className="aspect-[4/5] animate-pulse rounded-2xl bg-white/5" />;
}
