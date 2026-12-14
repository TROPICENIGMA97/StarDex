import type { Metadata } from "next";
import FormularioLogin from "./FormularioLogin";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <section className="mx-auto mt-16 w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-violet-900/30">
      <h1 className="mb-2 text-center text-3xl font-black">Entra a StarDex</h1>
      <p className="mb-8 text-center text-sm text-slate-400">Sigue a quienes te inspiran y no te pierdas nada de ellos.</p>
      <FormularioLogin />
    </section>
  );
}
