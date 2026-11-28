import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Thermometer, CalendarDays, Inbox, Loader2, RotateCw } from "lucide-react";
import { AppShell } from "@/components/alertau/AppShell";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS, CAT_COLOR, fetchReportes, fmtFecha } from "@/lib/reportes";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/reportes")({
  head: () => ({
    meta: [
      { title: "Mis reportes — AlertaU" },
      { name: "description", content: "Consulta los reportes que has creado." },
      { property: "og:title", content: "Mis reportes — AlertaU" },
      { property: "og:description", content: "Tus reportes del campus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <MisReportes />
    </AppShell>
  ),
});

function MisReportes() {
  const { user } = useAuth();
  const [filtro, setFiltro] = useState<string>("Todas");
  const q = useQuery({ queryKey: ["reportes", user?.id], queryFn: () => fetchReportes(user?.id), enabled: !!user });
  const list = (q.data ?? []).filter((r) => filtro === "Todas" || r.categoria === filtro);

  return (
    <div className="px-5 pt-8">
      <h1 className="text-2xl font-bold text-primary">Mis reportes</h1>
      <p className="text-sm text-muted-foreground">Lo que has alertado en tu campus</p>
      <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {["Todas", ...CATEGORIAS].map((c) => (
          <button
            key={c}
            onClick={() => setFiltro(c)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${filtro === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {q.isLoading && <Loader2 className="mx-auto mt-10 size-6 animate-spin text-accent" />}
        {q.isError && (
          <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-soft">
            <p className="text-sm text-destructive">No se pudieron cargar tus reportes.</p>
            <Button variant="outline" className="mt-3 rounded-xl" onClick={() => q.refetch()}><RotateCw /> Reintentar</Button>
          </div>
        )}
        {q.isSuccess && list.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-card p-8 text-center">
            <Inbox className="mx-auto size-10 text-muted-foreground" />
            <p className="mt-2 font-medium">Sin reportes aquí</p>
            <Link to="/nuevo" className="mt-3 inline-block text-sm font-semibold text-accent">Crear mi primer reporte →</Link>
          </div>
        )}
        {list.map((r) => (
          <article key={r.id} className="rounded-3xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full px-3 py-1 text-xs font-semibold text-primary-foreground" style={{ background: CAT_COLOR[r.categoria] }}>{r.categoria}</span>
              <span className="flex items-center gap-1 text-sm font-semibold text-primary"><Thermometer className="size-4 text-accent" />{r.temperatura_c.toFixed(1)} °C</span>
            </div>
            <p className="mt-3 text-sm text-foreground">{r.descripcion}</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="size-3.5" />{fmtFecha(r.created_at)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
