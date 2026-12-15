"use client";
import Link from "next/link";
import { useState } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

// El botón de Google solo aparece cuando Google está activado en Supabase (Authentication → Providers).
const conGoogle = process.env.NEXT_PUBLIC_LOGIN_GOOGLE === "1";

export default function FormularioLogin() {
  const supabase = clienteNavegador();
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<"inicio" | "enviando" | "enviado" | "error">("inicio");

  if (!supabase) {
    return (
      <p className="rounded-2xl border border-cometa/40 bg-cometa/10 p-4 text-sm text-cometa">
        El login todavía no está configurado. Agrega las variables de Supabase en <code>.env.local</code>.
      </p>
    );
  }

  const volverA = () => `${window.location.origin}/auth/callback`;

  async function enviarEnlace(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const { error } = await supabase!.auth.signInWithOtp({ email: correo, options: { emailRedirectTo: volverA() } });
    setEstado(error ? "error" : "enviado");
  }

  if (estado === "enviado") {
    return <p className="text-lg text-marfil">Te enviamos un enlace a tu correo. Ábrelo en este dispositivo para entrar.</p>;
  }

  return (
    <div className="space-y-4">
      {conGoogle && (
        <>
          <button
            onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: volverA() } })}
            className="w-full rounded-full bg-marfil px-5 py-3 font-semibold text-noche transition-colors hover:bg-white"
          >
            Continuar con Google
          </button>
          <div className="text-center text-sm text-estelar">o</div>
        </>
      )}
      <form onSubmit={enviarEnlace} className="space-y-3">
        <input
          type="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tu@correo.com"
          className="w-full rounded-full border border-borde bg-tinta px-5 py-3 outline-none focus:border-orquidea"
        />
        <button
          disabled={estado === "enviando"}
          className="w-full rounded-full bg-orquidea px-5 py-3 font-semibold text-noche transition-colors hover:bg-[#d9a8ff] disabled:opacity-50"
        >
          {estado === "enviando" ? "Enviando…" : "Enviarme un enlace"}
        </button>
        {estado === "error" && <p className="text-center text-sm text-[#ff9d7a]">No se pudo enviar el enlace. Revisa el correo e inténtalo otra vez.</p>}
      </form>
      <p className="pt-2 text-xs leading-relaxed text-estelar">
        Ulises Camacho Pérez, responsable de StarDex, usará tu correo, nombre y foto solo para crear tu cuenta, iniciar tu sesión y proteger
        el sitio. No los usamos para publicidad ni los vendemos. Al continuar aceptas los{" "}
        <Link href="/terminos" className="underline hover:text-marfil">Términos de uso</Link> y el{" "}
        <Link href="/privacidad" className="underline hover:text-marfil">Aviso de privacidad</Link>, donde puedes ver cómo ejercer tus
        derechos ARCO.
      </p>
    </div>
  );
}
