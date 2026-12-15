import { describe, expect, it } from "vitest";
import { AREAS, esArea } from "../src/lib/destacados";

describe("esArea", () => {
  it("acepta las áreas reales", () => {
    for (const a of AREAS) expect(esArea(a)).toBe(true);
  });
  it("rechaza nombres heredados de los objetos de JavaScript", () => {
    for (const a of ["toString", "constructor", "__proto__", "hasOwnProperty", "xyz"]) expect(esArea(a)).toBe(false);
  });
});

describe("destacados", () => {
  it("no repite personas", async () => {
    const { DESTACADOS } = await import("../src/lib/destacados");
    const todos = Object.values(DESTACADOS).flat();
    expect(new Set(todos).size).toBe(todos.length);
  });
});

describe("areaDestacada", () => {
  it("devuelve el área donde aparece la persona destacada", async () => {
    const { areaDestacada } = await import("../src/lib/destacados");
    expect(areaDestacada("Ada_Lovelace")).toBe("tecnologia");
    expect(areaDestacada("Leonora_Carrington")).toBe("arte");
    expect(areaDestacada("Alguien_Mas")).toBeUndefined();
  });
});
