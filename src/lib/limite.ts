// Límite de solicitudes por persona (dirección IP) para frenar a quien copie el sitio en masa con scripts.
// Vive en la memoria de cada servidor: no es un muro perfecto, pero corta la descarga masiva desde una misma IP.

export interface Regla {
  /** Solicitudes permitidas en la ventana */
  maximo: number;
  /** Duración de la ventana en milisegundos */
  ventanaMs: number;
}

/** Cuánto deja pedir cada parte del sitio por minuto. Una persona navegando no llega ni cerca. */
export const REGLAS: { prefijo: string; regla: Regla }[] = [
  { prefijo: "/api/", regla: { maximo: 60, ventanaMs: 60_000 } },
  { prefijo: "/buscar", regla: { maximo: 30, ventanaMs: 60_000 } },
  { prefijo: "/estrella/", regla: { maximo: 90, ventanaMs: 60_000 } },
];

/** Programas de descarga automática que no son navegadores. */
const ROBOTS = /\b(curl|wget|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww-perl|headlesschrome|phantomjs|puppeteer|playwright)\b/i;

export function esRobot(userAgent: string | null) {
  return !userAgent || ROBOTS.test(userAgent);
}

export function reglaPara(ruta: string) {
  return REGLAS.find((r) => ruta.startsWith(r.prefijo));
}

export function crearLimitador(ahora: () => number = Date.now) {
  const cuentas = new Map<string, { n: number; desde: number }>();

  /** Devuelve los segundos que hay que esperar, o 0 si la solicitud puede pasar. */
  return function revisar(clave: string, regla: Regla): number {
    const t = ahora();
    // Limpieza para que la memoria no crezca sin fin
    if (cuentas.size > 5000) {
      for (const [k, v] of cuentas) if (t - v.desde >= regla.ventanaMs) cuentas.delete(k);
    }
    const c = cuentas.get(clave);
    if (!c || t - c.desde >= regla.ventanaMs) {
      cuentas.set(clave, { n: 1, desde: t });
      return 0;
    }
    c.n++;
    if (c.n <= regla.maximo) return 0;
    return Math.ceil((regla.ventanaMs - (t - c.desde)) / 1000);
  };
}
