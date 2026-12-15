// Formas comunes que devuelven todos los conectores de StarDex.

export type Fetcher = typeof fetch;

export interface ResultadoBusqueda {
  slug: string;
  nombre: string;
  descripcion?: string;
  foto?: string;
}

export interface PerfilEstrella {
  slug: string;
  nombre: string;
  descripcion?: string;
  bio: string;
  foto?: string;
  urlFuente: string;
  fuente: "Wikipedia";
  /** ID de Wikidata (Q…): une a la persona con sus perfiles en otras fuentes */
  qid?: string;
}

export interface Cancion {
  id: number;
  titulo: string;
  album?: string;
  portada?: string;
  preview: string; // fragmento oficial de 30 s
  duracion: number; // segundos de la canción completa
  link: string;
}

export interface ArtistaMusical {
  id: number;
  nombre: string;
  foto?: string;
  fans: number;
  link: string;
  canciones: Cancion[];
}

export class ErrorConector extends Error {
  constructor(
    public fuente: string,
    public estado: number,
  ) {
    super(`${fuente} respondió ${estado}`);
  }
}

/** Tiempo máximo de espera por fuente: si no responde, esa parte del perfil se omite. */
export const TIEMPO_MAXIMO_MS = 8000;

/** Opciones de fetch con límite de tiempo. */
export function conLimite(init: RequestInit = {}): RequestInit {
  return { ...init, signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS) };
}
