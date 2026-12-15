import Link from "next/link";
import { clienteServidor } from "@/lib/supabase/servidor";

// Lee la sesión: siempre se usa dentro de <Suspense>.
export default async function MenuUsuario() {
  const supabase = await clienteServidor();
  const { data } = (await supabase?.auth.getClaims()) ?? { data: null };
  const claims = data?.claims;

  if (!claims) {
    return (
      <Link href="/login" className="shrink-0 rounded-full bg-marfil px-4 py-2 text-sm font-semibold text-noche transition-colors hover:bg-white">
        Entrar
      </Link>
    );
  }

  const meta = (claims.user_metadata ?? {}) as { full_name?: string; avatar_url?: string };
  const nombre = meta.full_name ?? String(claims.email ?? "").split("@")[0];
  return (
    <details className="relative shrink-0">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-borde py-1 pl-1 pr-3 text-sm hover:border-marfil/60">
        <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-orquidea font-bold text-noche">
          {meta.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={meta.avatar_url} alt="" className="size-full object-cover" />
          ) : (
            nombre.charAt(0).toUpperCase()
          )}
        </span>
        <span className="hidden max-w-32 truncate sm:inline">{nombre}</span>
      </summary>
      <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-borde bg-tinta py-1 text-sm shadow-2xl shadow-black/40">
        <Link href="/mis-estrellas" className="block px-4 py-2 hover:bg-borde/60">
          Mis estrellas
        </Link>
        <form action="/auth/salir" method="post">
          <button className="w-full px-4 py-2 text-left text-estelar hover:bg-borde/60 hover:text-marfil">Cerrar sesión</button>
        </form>
      </div>
    </details>
  );
}
