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
