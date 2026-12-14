import Link from "next/link";

export default function NoEncontrado() {
  return (
    <section className="py-24 text-center">
      <p className="text-6xl">🌌</p>
      <h1 className="mt-4 text-3xl font-black">Esta estrella no está en el mapa</h1>
      <p className="mt-2 text-slate-400">No encontramos a esa persona. Prueba con otro nombre.</p>
      <Link href="/" className="mt-8 inline-block rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 font-bold">
        Volver al inicio
      </Link>
    </section>
  );
}
