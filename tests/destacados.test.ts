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
