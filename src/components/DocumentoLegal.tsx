import Link from "next/link";

export const CORREO_CONTACTO = "uxamp9769@gmail.com";
export const ACTUALIZADO = "15 de diciembre de 2026";

export interface Seccion {
  id: string;
  titulo: string;
  contenido: React.ReactNode;
}

// Plantilla común de Aviso de privacidad y Términos: índice a la izquierda, texto legible a la derecha.
export default function DocumentoLegal({
  titulo,
  intro,
  secciones,
  otro,
}: {
  titulo: string;
  intro: React.ReactNode;
  secciones: Seccion[];
  otro: { href: string; texto: string };
}) {
  return (
    <article className="py-16">
      <header className="max-w-3xl">
        <h1 className="titular text-5xl sm:text-6xl">{titulo}</h1>
        <p className="mt-4 text-sm text-estelar">Última actualización: {ACTUALIZADO}</p>
        <div className="legal mt-8 text-lg">{intro}</div>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Contenido" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="space-y-2 border-l border-borde pl-4 text-sm text-estelar">
            {secciones.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-marfil">
                  {i + 1}. {s.titulo}
                </a>
              </li>
            ))}
          </ol>
          <Link href={otro.href} className="mt-6 inline-block text-sm text-orquidea hover:underline">
            {otro.texto}
          </Link>
        </nav>

        <div className="legal max-w-[68ch] space-y-12">
          {secciones.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2>
                {i + 1}. {s.titulo}
              </h2>
              {s.contenido}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

export function Externo({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function Correo() {
  return <a href={`mailto:${CORREO_CONTACTO}`}>{CORREO_CONTACTO}</a>;
}
