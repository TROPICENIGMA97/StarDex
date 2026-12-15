"use client";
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
    </div>
  );
}
