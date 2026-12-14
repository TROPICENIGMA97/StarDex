import { describe, expect, it } from "vitest";
import { inferirCategoria } from "../src/lib/categorias";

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

  it("si es músico en Deezer gana música", () => {
    expect(inferirCategoria("actor estadounidense", true)).toBe("musica");
  });

  it("sin descripción es otro", () => {
    expect(inferirCategoria(undefined, false)).toBe("otro");
  });
});
