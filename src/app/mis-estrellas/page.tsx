import type { Metadata } from "next";
import ListaSeguidos from "./ListaSeguidos";

export const metadata: Metadata = { title: "Mis estrellas" };

export default function MisEstrellas() {
  return (
    <section className="pt-12">
      <h1 className="titular text-5xl sm:text-7xl">Mis estrellas</h1>
      <p className="mt-3 max-w-xl text-lg text-marfil/75">Las personas que sigues, guardadas en este dispositivo.</p>
      <ListaSeguidos />
    </section>
  );
}
