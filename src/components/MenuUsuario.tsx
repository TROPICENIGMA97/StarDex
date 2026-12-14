import Link from "next/link";
import { clienteServidor } from "@/lib/supabase/servidor";

// Lee la sesión: siempre se usa dentro de <Suspense>.
export default async function MenuUsuario() {
  const supabase = await clienteServidor();
  const { data } = (await supabase?.auth.getClaims()) ?? { data: null };
  const claims = data?.claims;

  if (!claims) {
    return (
      <Link
        href="/login"
        className="rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold transition hover:opacity-90"
      >
        Entrar
      </Link>
    );
  }

  const meta = (claims.user_metadata ?? {}) as { full_name?: string };
  const nombre = meta.full_name ?? String(claims.email ?? "").split("@")[0];
  return (
    <form action="/auth/salir" method="post" className="flex items-center gap-3 text-sm">
      <span className="hidden text-slate-300 sm:inline">Hola, {nombre}</span>
      <button className="rounded-full border border-white/10 px-3 py-1.5 text-slate-300 hover:bg-white/10">Salir</button>
    </form>
  );
}
