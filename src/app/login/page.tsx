import type { Metadata } from "next";
import FormularioLogin from "./FormularioLogin";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <section className="mx-auto mt-20 w-full max-w-sm">
      <h1 className="titular text-5xl">Entra a StarDex</h1>
      <p className="mb-10 mt-4 text-marfil/75">Guarda a quienes sigues y llévalos contigo en cualquier dispositivo.</p>
      <FormularioLogin />
    </section>
  );
}
