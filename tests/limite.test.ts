import { describe, expect, it } from "vitest";
import { crearLimitador, esRobot, reglaPara } from "../src/lib/limite";

describe("límite anti-copia", () => {
  it("deja pasar hasta el máximo y luego pide esperar", () => {
    let t = 0;
    const revisar = crearLimitador(() => t);
    const regla = { maximo: 3, ventanaMs: 60_000 };
    expect([1, 2, 3].map(() => revisar("ip", regla))).toEqual([0, 0, 0]);
    expect(revisar("ip", regla)).toBe(60);
    t = 30_000;
    expect(revisar("ip", regla)).toBe(30);
    expect(revisar("otra-ip", regla)).toBe(0);
    t = 60_000;
    expect(revisar("ip", regla)).toBe(0);
  });

  it("reconoce scripts y deja pasar navegadores", () => {
    expect(esRobot("curl/8.5.0")).toBe(true);
    expect(esRobot("python-requests/2.32")).toBe(true);
    expect(esRobot(null)).toBe(true);
    expect(esRobot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36")).toBe(false);
    expect(esRobot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1")).toBe(false);
  });

  it("aplica la regla correcta por ruta", () => {
    expect(reglaPara("/api/sugerencias")?.prefijo).toBe("/api/");
    expect(reglaPara("/estrella/Shakira")?.prefijo).toBe("/estrella/");
    expect(reglaPara("/")).toBeUndefined();
  });
});
