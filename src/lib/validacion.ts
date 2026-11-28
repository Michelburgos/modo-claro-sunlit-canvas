export type Borrador = {
  lat: number | null;
  lon?: number | null;
  clima: { temperatura: number; humedad: number; elevacion: number } | null;
  accel: { x: number; y: number; z: number } | null;
  categoria: string | null;
  descripcion: string;
};

/** Devuelve la lista de datos obligatorios que faltan. */
export function validarReporte(b: Borrador): string[] {
  const faltan: string[] = [];
  if (b.lat == null || b.lon == null) faltan.push("Ubicación");
  if (!b.clima) faltan.push("Clima");
  if (!b.accel) faltan.push("Movimiento");
  if (!b.categoria) faltan.push("Categoría");
  if (b.descripcion.trim().length < 3) faltan.push("Descripción");
  return faltan;
}
