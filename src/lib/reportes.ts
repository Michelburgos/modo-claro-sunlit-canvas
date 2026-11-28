import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Reporte = Tables<"reportes">;
export const CATEGORIAS = ["Obstáculo", "Infraestructura", "Otro"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const CAT_COLOR: Record<string, string> = {
  "Obstáculo": "var(--cat-obstaculo)",
  Infraestructura: "var(--cat-infra)",
  Otro: "var(--cat-otro)",
};

export async function fetchReportes(userId?: string): Promise<Reporte[]> {
  let q = supabase.from("reportes").select("*").order("created_at", { ascending: false }).limit(500);
  if (userId) q = q.eq("user_id", userId);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data;
}

export type Clima = { temperatura: number; humedad: number; elevacion: number };

export async function fetchClima(lat: number, lon: number): Promise<Clima> {
  const [f, e] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`),
    fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`),
  ]);
  if (!f.ok || !e.ok) throw new Error("No se pudo consultar Open-Meteo");
  const fj = (await f.json()) as { current?: { temperature_2m?: number; relative_humidity_2m?: number } };
  const ej = (await e.json()) as { elevation?: number[] };
  const t = fj.current?.temperature_2m;
  const h = fj.current?.relative_humidity_2m;
  const el = ej.elevation?.[0];
  if (t == null || h == null || el == null) throw new Error("Respuesta incompleta de Open-Meteo");
  return { temperatura: t, humedad: h, elevacion: el };
}

export function getPosition(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Tu dispositivo no tiene GPS disponible"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
      (err) => reject(new Error(err.code === 1 ? "Permiso de ubicación denegado" : "No se pudo obtener la ubicación")),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  });
}

export const fmtFecha = (iso: string) =>
  new Date(iso).toLocaleString("es", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
