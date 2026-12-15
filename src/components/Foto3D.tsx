"use client";
import { useRef } from "react";

// Inclina la foto siguiendo el puntero, con reflejo de luz y sombra que da profundidad.
// Sin efecto en pantallas táctiles ni con "reducir movimiento".
export default function Foto3D({
  children,
  className = "",
  intensidad = 14,
  color = "#c98bff",
}: {
  children: React.ReactNode;
  className?: string;
  intensidad?: number;
  color?: string;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const marco = useRef<number | null>(null);

  function mover(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = caja.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0 a 1
    const y = (e.clientY - r.top) / r.height;
    if (marco.current) cancelAnimationFrame(marco.current);
    marco.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - y) * intensidad}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * intensidad}deg`);
      el.style.setProperty("--gx", `${x * 100}%`);
      el.style.setProperty("--gy", `${y * 100}%`);
      el.style.setProperty("--brillo", "1");
      el.style.setProperty("--sx", `${(0.5 - x) * 30}px`);
      el.style.setProperty("--sy", `${(0.5 - y) * 30 + 24}px`);
    });
  }

  function salir() {
    const el = caja.current;
    if (!el) return;
    if (marco.current) cancelAnimationFrame(marco.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--brillo", "0");
    el.style.setProperty("--sx", "0px");
    el.style.setProperty("--sy", "18px");
  }

  return (
    <div className="[perspective:900px]" onPointerMove={mover} onPointerLeave={salir}>
      <div
        ref={caja}
        className={`foto3d relative ${className}`}
        style={{ "--sombra": color } as React.CSSProperties}
      >
        {children}
        <span aria-hidden className="foto3d-brillo pointer-events-none absolute inset-0" />
      </div>
    </div>
  );
}
