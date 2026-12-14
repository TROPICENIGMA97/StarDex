"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function Buscador({ compacto = false }: { compacto?: boolean }) {
  const router = useRouter();
  const [texto, setTexto] = useState(useSearchParams().get("q") ?? "");

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (texto.trim()) router.push(`/buscar?q=${encodeURIComponent(texto.trim())}`);
      }}
      className={compacto ? "mx-auto max-w-md" : "mx-auto max-w-2xl"}
    >
      <label className="relative block">
        <span className="sr-only">Buscar</span>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={compacto ? "Buscar…" : "Busca a quien te inspira: Shakira, Messi, Frida Kahlo…"}
          className={`w-full rounded-full border border-white/10 bg-white/5 pl-10 pr-4 outline-none transition focus:border-violet-400 focus:bg-white/10 ${
            compacto ? "py-2 text-sm" : "py-4 text-lg shadow-xl shadow-violet-950/40"
          }`}
        />
      </label>
    </form>
  );
}
