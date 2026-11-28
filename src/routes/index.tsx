import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LocateFixed, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/alertau/AppShell";
import { MapView } from "@/components/alertau/MapView";
import { LogoMark } from "@/components/alertau/Logo";
import { CATEGORIAS, CAT_COLOR, fetchReportes, getPosition } from "@/lib/reportes";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mapa — AlertaU" },
      { name: "description", content: "Mapa de reportes del campus en tiempo real." },
      { property: "og:title", content: "AlertaU — Tu campus, tu voz, tu alerta" },
      { property: "og:description", content: "Reporta problemas en tu campus universitario." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <MapaPage />
    </AppShell>
  ),
});

const DEFAULT: [number, number] = [4.6371, -74.0826];

function MapaPage() {
  const { data = [] } = useQuery({ queryKey: ["reportes", "todos"], queryFn: () => fetchReportes() });
  const first = data[0];
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [me, setMe] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);

  const ubicarme = async () => {
    setLocating(true);
    try {
      const p = await getPosition();
      setMe([p.lat, p.lon]);
      setCenter([p.lat, p.lon]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo ubicar");
    } finally {
      setLocating(false);
    }
  };

  const c = center ?? (first ? [first.latitud, first.longitud] : DEFAULT);

  return (
    <div className="relative h-dvh">
      <MapView reportes={data} center={c} me={me} className="absolute inset-0" />
      <header className="absolute inset-x-4 top-4 z-[1000] flex items-center gap-3 rounded-3xl border border-border bg-card/95 p-3 shadow-float backdrop-blur">
        <LogoMark className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-primary">Alerta<span className="text-accent">U</span></p>
          <p className="truncate text-xs text-muted-foreground">{data.length} reportes en el campus</p>
        </div>
      </header>
      <div className="absolute left-4 top-24 z-[1000] flex flex-col gap-1.5 rounded-2xl border border-border bg-card/95 p-2.5 text-xs shadow-soft">
        {CATEGORIAS.map((c) => (
          <span key={c} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: CAT_COLOR[c] }} />
            {c}
          </span>
        ))}
      </div>
      <div className="absolute bottom-28 right-4 z-[1000] flex flex-col items-end gap-3">
        <button onClick={ubicarme} className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-medium text-primary shadow-float">
          {locating ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4 text-accent" />}
          Ubicarme
        </button>
        <Link to="/nuevo" aria-label="Crear reporte" className="grid size-16 place-items-center rounded-full bg-brand text-primary-foreground shadow-float">
          <Plus className="size-8" />
        </Link>
      </div>
    </div>
  );
}
