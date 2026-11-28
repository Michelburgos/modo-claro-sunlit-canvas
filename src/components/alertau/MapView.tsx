import { useEffect, useRef } from "react";
import type * as L from "leaflet";
import { CAT_COLOR, fmtFecha, type Reporte } from "@/lib/reportes";

type Props = {
  reportes?: Reporte[];
  center: [number, number];
  zoom?: number;
  me?: [number, number] | null;
  className?: string;
  interactive?: boolean;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function MapView({ reportes = [], center, zoom = 16, me, className = "", interactive = true }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const lib = useRef<typeof L | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const meLayer = useRef<L.Marker | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      const Lf = (mod.default ?? mod) as typeof L;
      if (cancelled || !el.current || map.current) return;
      lib.current = Lf;
      const m = Lf.map(el.current, {
        zoomControl: false,
        attributionControl: true,
        dragging: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        touchZoom: interactive,
      }).setView(center, zoom);
      Lf.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      }).addTo(m);
      layer.current = Lf.layerGroup().addTo(m);
      map.current = m;
      draw();
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = () => {
    const Lf = lib.current;
    const m = map.current;
    if (!Lf || !m || !layer.current) return;
    layer.current.clearLayers();
    for (const r of reportes) {
      const icon = Lf.divIcon({
        className: "",
        html: `<div class="au-pin" style="background:${CAT_COLOR[r.categoria] ?? "var(--cat-otro)"}"></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -26],
      });
      Lf.marker([r.latitud, r.longitud], { icon })
        .bindPopup(
          `<div style="min-width:190px">
            <div style="font-weight:600;color:${CAT_COLOR[r.categoria]}">${esc(r.categoria)}</div>
            <div style="margin:6px 0;color:var(--foreground)">${esc(r.descripcion)}</div>
            <div style="font-size:12px;color:var(--muted-foreground)">${fmtFecha(r.created_at)}</div>
            <div style="display:flex;gap:10px;margin-top:6px;font-size:12px">
              <span>🌡️ ${r.temperatura_c.toFixed(1)} °C</span><span>💧 ${r.humedad_pct.toFixed(0)} %</span>
            </div></div>`,
        )
        .addTo(layer.current);
    }
    meLayer.current?.remove();
    if (me) {
      meLayer.current = Lf.marker(me, {
        icon: Lf.divIcon({ className: "", html: '<div class="au-me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
      }).addTo(m);
    }
  };

  useEffect(draw, [reportes, me]);
  useEffect(() => {
    map.current?.flyTo(center, map.current.getZoom() < 15 ? zoom : map.current.getZoom(), { duration: 0.6 });
  }, [center[0], center[1]]);

  return <div ref={el} className={`isolate ${className}`} />;
}
