"use client";
import { useState } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

export default function FormularioLogin() {
  const supabase = clienteNavegador();
  const [correo, setCorreo] = useState("");
  const [estado, setEstado] = useState<"inicio" | "enviando" | "enviado" | "error">("inicio");

  if (!supabase) {
    return (
      <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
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
    return <p className="text-center text-violet-200">Revisa tu correo: te enviamos un enlace para entrar ✨</p>;
  }

  return (
    <div className="space-y-4">
      <button
        onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: volverA() } })}
        className="w-full rounded-full bg-white px-5 py-3 font-semibold text-slate-900 transition hover:bg-slate-200"
      >
        Continuar con Google
      </button>
      <div className="text-center text-xs uppercase tracking-widest text-slate-500">o</div>
      <form onSubmit={enviarEnlace} className="space-y-3">
        <input
          type="email"
          required
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="tu@correo.com"
          className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-3 outline-none focus:border-violet-400"
        />
        <button
          disabled={estado === "enviando"}
          className="w-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 font-semibold transition hover:opacity-90 disabled:opacity-50"
        >
          {estado === "enviando" ? "Enviando…" : "Recibir enlace por correo"}
        </button>
        {estado === "error" && <p className="text-center text-sm text-rose-300">No se pudo enviar. Intenta de nuevo.</p>}
      </form>
    </div>
  );
}
