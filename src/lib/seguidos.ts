"use client";
import { useSyncExternalStore } from "react";

// Estrellas que sigues, guardadas en este navegador.
// En la fase 3 se moverán a Supabase para que se sincronicen entre dispositivos.

export interface Seguido {
  slug: string;
  nombre: string;
  descripcion?: string;
  foto?: string;
}

const CLAVE = "stardex:seguidos";
const EVENTO = "stardex:seguidos-cambio";
const VACIO: Seguido[] = [];
let cache: { crudo: string | null; lista: Seguido[] } = { crudo: null, lista: VACIO };

function leer(): Seguido[] {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo !== cache.crudo) {
      const datos: unknown = crudo ? JSON.parse(crudo) : null;
      const lista = Array.isArray(datos) ? datos.filter((s): s is Seguido => typeof s?.slug === "string" && typeof s?.nombre === "string") : VACIO;
      cache = { crudo, lista };
    }
    return cache.lista;
  } catch {
    return VACIO;
  }
}

function escribir(lista: Seguido[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    /* almacenamiento no disponible */
  }
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(cb: () => void) {
  window.addEventListener(EVENTO, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENTO, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSeguidos() {
  const lista = useSyncExternalStore(suscribir, leer, () => VACIO);
  return {
    lista,
    sigue: (slug: string) => lista.some((s) => s.slug === slug),
    alternar(estrella: Seguido) {
      const actual = leer();
      escribir(
        actual.some((s) => s.slug === estrella.slug)
          ? actual.filter((s) => s.slug !== estrella.slug)
          : [estrella, ...actual],
      );
    },
  };
}
