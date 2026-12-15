import Link from "next/link";

export default function NoEncontrado() {
  return (
    <section className="py-28">
      <h1 className="titular text-6xl sm:text-8xl">Esa estrella no está en el mapa.</h1>
      <p className="mt-6 max-w-lg text-lg text-marfil/75">No encontramos a esa persona en Wikipedia. Busca con su nombre completo o explora por área.</p>
      <Link href="/explorar/musica" className="mt-10 inline-block rounded-full bg-orquidea px-6 py-3 font-semibold text-noche">
        Explorar estrellas
      </Link>
    </section>
  );
}
