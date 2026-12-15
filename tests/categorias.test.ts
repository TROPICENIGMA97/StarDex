import { describe, expect, it } from "vitest";
import { inferirCategoria, mostrarMusica } from "../src/lib/categorias";

describe("inferirCategoria", () => {
  it.each([
    ["futbolista argentino", "deporte"],
    ["actriz mexicana", "cine"],
    ["escritor colombiano", "literatura"],
    ["física y química polaca", "ciencia"],
    ["programador e informático británico", "tecnologia"],
    ["pintora mexicana", "arte"],
    ["cantautora colombiana", "musica"],
    ["político", "otro"],
  ])("%s → %s", (descripcion, esperado) => {
    expect(inferirCategoria(descripcion, false)).toBe(esperado);
  });

  it("la descripción manda sobre Deezer", () => {
    expect(inferirCategoria("futbolista argentino", true)).toBe("deporte");
    expect(inferirCategoria(undefined, true)).toBe("musica");
  });

  it("solo muestra música de homónimos famosos y nunca a deportistas o científicos", () => {
    expect(mostrarMusica("deporte", 9_000_000)).toBe(false);
    expect(mostrarMusica("ciencia", 50_000)).toBe(false);
    expect(mostrarMusica("musica", 165)).toBe(true);
    expect(mostrarMusica("otro", 165)).toBe(false);
    expect(mostrarMusica("cine", 2_000_000)).toBe(true);
    expect(mostrarMusica("otro", undefined)).toBe(false);
  });

  it("sin descripción es otro", () => {
    expect(inferirCategoria(undefined, false)).toBe("otro");
  });
});

describe("la primera profesión decide el área", () => {
  it("usa la que aparece antes en la descripción", () => {
    expect(inferirCategoria("pintora y escritora anglomexicana", false)).toBe("arte");
    expect(inferirCategoria("escritora y pintora", false)).toBe("literatura");
    expect(inferirCategoria("periodista y narradora mexicana", false)).toBe("literatura");
    expect(inferirCategoria("etóloga y activista británica (1934-2025)", false)).toBe("ciencia");
    expect(inferirCategoria("rapero, cantante y productor discográfico", false)).toBe("musica");
  });
});
