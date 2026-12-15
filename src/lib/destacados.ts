import type { Categoria } from "./categorias";

// Selección inicial por área (claves de Wikipedia en español).
export const DESTACADOS: Record<Exclude<Categoria, "otro">, string[]> = {
  musica: ["Shakira", "Bad_Bunny", "Natalia_Lafourcade", "Taylor_Swift", "Luis_Miguel", "Rosalía_(cantante)"],
  cine: ["Guillermo_del_Toro", "Salma_Hayek", "Gael_García_Bernal", "Meryl_Streep", "Alfonso_Cuarón", "Yalitza_Aparicio"],
  deporte: ["Lionel_Messi", "Serena_Williams", "Sergio_Pérez", "Lorena_Ochoa", "Usain_Bolt", "Rafael_Nadal"],
  literatura: ["Gabriel_García_Márquez", "Octavio_Paz", "Isabel_Allende", "Elena_Poniatowska", "Juan_Rulfo", "Julio_Cortázar"],
  ciencia: ["Marie_Curie", "Mario_Molina_(químico)", "Albert_Einstein", "Rosalind_Franklin", "Carl_Sagan", "Jane_Goodall"],
  tecnologia: ["Ada_Lovelace", "Alan_Turing", "Guillermo_González_Camarena", "Grace_Hopper", "Linus_Torvalds", "Tim_Berners-Lee"],
  arte: ["Frida_Kahlo", "Diego_Rivera", "Remedios_Varo", "Pablo_Picasso", "Leonora_Carrington", "Rufino_Tamayo"],
};

export const AREAS = Object.keys(DESTACADOS) as (keyof typeof DESTACADOS)[];

export function esArea(valor: string): valor is keyof typeof DESTACADOS {
  return Object.hasOwn(DESTACADOS, valor);
}

/** Si la persona está entre las destacadas, el área donde aparece (para que el perfil diga lo mismo). */
export function areaDestacada(slug: string): Exclude<Categoria, "otro"> | undefined {
  for (const [area, slugs] of Object.entries(DESTACADOS)) if (slugs.includes(slug)) return area as Exclude<Categoria, "otro">;
  return undefined;
}
