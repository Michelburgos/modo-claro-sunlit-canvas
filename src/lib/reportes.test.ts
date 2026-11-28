import { describe, it, expect } from "vitest";
import { validarReporte } from "./validacion";

const base = { lat: 1, lon: 2, clima: { temperatura: 20, humedad: 50, elevacion: 10 }, accel: { x: 0, y: 0, z: 9.8 }, categoria: "Otro", descripcion: "Luminaria rota" };

describe("validarReporte", () => {
  it("acepta un reporte completo", () => expect(validarReporte(base)).toEqual([]));
  it("rechaza sin ubicación", () => expect(validarReporte({ ...base, lat: null })).toContain("Ubicación"));
  it("rechaza sin movimiento", () => expect(validarReporte({ ...base, accel: null })).toContain("Movimiento"));
  it("rechaza sin clima", () => expect(validarReporte({ ...base, clima: null })).toContain("Clima"));
  it("rechaza sin categoría", () => expect(validarReporte({ ...base, categoria: null })).toContain("Categoría"));
  it("rechaza descripción vacía", () => expect(validarReporte({ ...base, descripcion: "  " })).toContain("Descripción"));
});
