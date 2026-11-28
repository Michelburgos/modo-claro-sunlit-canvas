import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, MapPin, Mountain, Droplets, Thermometer, RotateCw, Smartphone, Send, Construction, Lightbulb, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/alertau/AppShell";
import { MapView } from "@/components/alertau/MapView";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { CATEGORIAS, CAT_COLOR, fetchClima, getPosition, type Categoria, type Clima } from "@/lib/reportes";
import { validarReporte } from "@/lib/validacion";

export const Route = createFileRoute("/nuevo")({
  head: () => ({
    meta: [
      { title: "Nuevo reporte — AlertaU" },
      { name: "description", content: "Crea un reporte en tres pasos." },
      { property: "og:title", content: "Nuevo reporte — AlertaU" },
      { property: "og:description", content: "Reporta un problema en tu campus." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell nav={false}>
      <Wizard />
    </AppShell>
  ),
});

type XYZ = { x: number; y: number; z: number };
const PASOS = ["Ubicación", "Movimiento", "Descripción"];
const CAT_ICON = { "Obstáculo": Construction, Infraestructura: Lightbulb, Otro: HelpCircle } as const;

function Wizard() {
  const [paso, setPaso] = useState(0);
  const [pos, setPos] = useState<{ lat: number; lon: number } | null>(null);
  const [clima, setClima] = useState<Clima | null>(null);
  const [locErr, setLocErr] = useState<string | null>(null);
  const [climaErr, setClimaErr] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [accel, setAccel] = useState<XYZ | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [descripcion, setDescripcion] = useState("");
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const ubicar = async () => {
    setLocating(true);
    setLocErr(null);
    setClimaErr(null);
    try {
      const p = await getPosition();
      setPos(p);
      try {
        setClima(await fetchClima(p.lat, p.lon));
      } catch (e) {
        setClimaErr(e instanceof Error ? e.message : "Error de clima");
      }
    } catch (e) {
      setLocErr(e instanceof Error ? e.message : "Error de ubicación");
    } finally {
      setLocating(false);
    }
  };
  const reintentarClima = async () => {
    if (!pos) return;
    setLocating(true);
    setClimaErr(null);
    try { setClima(await fetchClima(pos.lat, pos.lon)); } catch (e) { setClimaErr(e instanceof Error ? e.message : "Error"); } finally { setLocating(false); }
  };

  useEffect(() => { void ubicar(); }, []);

  const faltan = validarReporte({ lat: pos?.lat ?? null, lon: pos?.lon ?? null, clima, accel, categoria, descripcion });

  const enviar = useMutation({
    mutationFn: async () => {
      if (faltan.length || !pos || !clima || !accel || !categoria || !user) throw new Error(`Faltan datos: ${faltan.join(", ")}`);
      const { error } = await supabase.from("reportes").insert({
        user_id: user.id, categoria, descripcion: descripcion.trim(),
        latitud: pos.lat, longitud: pos.lon,
        accel_x: accel.x, accel_y: accel.y, accel_z: accel.z,
        temperatura_c: clima.temperatura, humedad_pct: clima.humedad,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["reportes"] });
      toast.success("¡Reporte enviado! Gracias por cuidar tu campus.");
      navigate({ to: "/reportes" });
    },
    onError: (e) => toast.error(`No se pudo enviar: ${e.message}. Tus datos siguen aquí, intenta de nuevo.`),
  });

  const puedeAvanzar = paso === 0 ? !!pos && !!clima : paso === 1 ? !!accel : faltan.length === 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-card px-5 pt-6 pb-5 shadow-soft">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="Cerrar" className="grid size-10 place-items-center rounded-2xl bg-muted"><ArrowLeft className="size-5 text-primary" /></Link>
          <div><p className="text-xs text-muted-foreground">Paso {paso + 1} de 3</p><h1 className="text-lg font-bold text-primary">{PASOS[paso]}</h1></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {PASOS.map((p, i) => <div key={p} className={`h-1.5 rounded-full transition-colors ${i <= paso ? "bg-accent" : "bg-muted"}`} />)}
        </div>
      </header>

      <div className="flex-1 space-y-4 px-5 py-5">
        {paso === 0 && (
          <>
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
              {pos ? <MapView center={[pos.lat, pos.lon]} me={[pos.lat, pos.lon]} zoom={17} className="h-52 w-full" interactive={false} />
                : <div className="grid h-52 place-items-center bg-muted text-sm text-muted-foreground">{locating ? <Loader2 className="size-6 animate-spin text-accent" /> : "Sin ubicación"}</div>}
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4">
                <MapPin className="size-5 text-accent" />
                <p className="truncate text-sm font-medium">{pos ? `${pos.lat.toFixed(5)}, ${pos.lon.toFixed(5)}` : "Obteniendo GPS…"}</p>
                <Button size="sm" variant="outline" className="rounded-xl" disabled={locating} onClick={ubicar}>
                  {locating ? <Loader2 className="animate-spin" /> : <RotateCw />} Actualizar
                </Button>
              </div>
            </div>
            {locErr && <ErrorBox msg={locErr} onRetry={ubicar} />}
            {climaErr && <ErrorBox msg={climaErr} onRetry={reintentarClima} />}
            <div className="grid grid-cols-3 gap-3">
              <Dato icon={Thermometer} label="Temperatura" value={clima ? `${clima.temperatura.toFixed(1)}°C` : null} tone="bg-warning-soft text-warning" />
              <Dato icon={Droplets} label="Humedad" value={clima ? `${clima.humedad.toFixed(0)}%` : null} tone="bg-accent-soft text-accent" />
              <Dato icon={Mountain} label="Elevación" value={clima ? `${clima.elevacion.toFixed(0)} m` : null} tone="bg-info-soft text-primary" />
            </div>
          </>
        )}
        {paso === 1 && <Movimiento accel={accel} onDone={setAccel} />}
        {paso === 2 && (
          <>
            <p className="text-sm font-semibold text-primary">Categoría</p>
            <div className="grid grid-cols-3 gap-3">
              {CATEGORIAS.map((c) => {
                const Icon = CAT_ICON[c];
                const on = categoria === c;
                return (
                  <button key={c} onClick={() => setCategoria(c)} className={`flex flex-col items-center gap-2 rounded-3xl border-2 bg-card p-4 text-xs font-semibold shadow-soft transition ${on ? "border-accent" : "border-transparent"}`}>
                    <span className="grid size-11 place-items-center rounded-2xl text-primary-foreground" style={{ background: CAT_COLOR[c] }}><Icon className="size-5" /></span>
                    {c}
                  </button>
                );
              })}
            </div>
            <p className="pt-2 text-sm font-semibold text-primary">Descripción</p>
            <Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={1000} placeholder="Ej.: El sendero junto a la biblioteca está bloqueado por ramas caídas." className="min-h-28 rounded-2xl bg-card" />
            <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
              <p className="text-sm font-semibold text-primary">Resumen</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <Fila k="Coordenadas" v={pos ? `${pos.lat.toFixed(4)}, ${pos.lon.toFixed(4)}` : null} />
                <Fila k="Categoría" v={categoria} />
                <Fila k="Temperatura" v={clima ? `${clima.temperatura.toFixed(1)} °C` : null} />
                <Fila k="Humedad" v={clima ? `${clima.humedad.toFixed(0)} %` : null} />
                <Fila k="Elevación" v={clima ? `${clima.elevacion.toFixed(0)} m` : null} />
                <Fila k="Acelerómetro" v={accel ? `${accel.x.toFixed(2)} / ${accel.y.toFixed(2)} / ${accel.z.toFixed(2)}` : null} />
              </dl>
              {faltan.length > 0 && <p className="mt-3 rounded-xl bg-warning-soft p-2 text-xs text-foreground">Falta: {faltan.join(", ")}</p>}
            </div>
          </>
        )}
      </div>

      <footer className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-border bg-card px-5 py-4">
        <Button variant="outline" className="h-12 rounded-2xl" disabled={paso === 0 || enviar.isPending} onClick={() => setPaso((p) => p - 1)}>
          <ArrowLeft /> Regresar
        </Button>
        {paso < 2 ? (
          <Button className="h-12 rounded-2xl bg-brand" disabled={!puedeAvanzar} onClick={() => setPaso((p) => p + 1)}>
            Siguiente <ArrowRight />
          </Button>
        ) : (
          <Button className="h-12 rounded-2xl bg-brand" disabled={!puedeAvanzar || enviar.isPending} onClick={() => enviar.mutate()}>
            {enviar.isPending ? <Loader2 className="animate-spin" /> : <Send />} Enviar
          </Button>
        )}
      </footer>
    </div>
  );
}

function Movimiento({ accel, onDone }: { accel: XYZ | null; onDone: (v: XYZ) => void }) {
  const [live, setLive] = useState<XYZ | null>(accel);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(3);
  const [err, setErr] = useState<string | null>(null);
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => () => stopRef.current(), []);

  const capturar = async () => {
    setErr(null);
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      setErr("Este dispositivo no tiene acelerómetro disponible.");
      return;
    }
    const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DME.requestPermission === "function") {
      try {
        if ((await DME.requestPermission()) !== "granted") { setErr("Permiso de movimiento denegado."); return; }
      } catch { setErr("No se pudo pedir permiso de movimiento."); return; }
    }
    let last: XYZ | null = null;
    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity ?? e.acceleration;
      if (a && a.x != null && a.y != null && a.z != null) {
        last = { x: a.x, y: a.y, z: a.z };
        setLive(last);
      }
    };
    window.addEventListener("devicemotion", handler);
    setRunning(true);
    setLeft(3);
    const start = Date.now();
    const tick = setInterval(() => setLeft(Math.max(0, 3 - Math.floor((Date.now() - start) / 1000))), 200);
    const end = setTimeout(() => finish(), 3000);
    const stop = () => { window.removeEventListener("devicemotion", handler); clearInterval(tick); clearTimeout(end); };
    stopRef.current = stop;
    function finish() {
      stop();
      setRunning(false);
      if (last) { onDone(last); toast.success("Movimiento capturado"); }
      else setErr("No llegaron lecturas del acelerómetro. Abre la app en tu teléfono e inténtalo de nuevo.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-soft">
        <div className={`mx-auto grid size-24 place-items-center rounded-full bg-accent-soft ${running ? "animate-pulse" : ""}`}>
          <Smartphone className={`size-10 text-accent ${running ? "animate-bounce" : ""}`} />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {running ? `Mueve tu teléfono… ${left}s` : accel ? "Muestra guardada. Puedes capturar de nuevo." : "Captura 3 segundos de lecturas del acelerómetro."}
        </p>
        <Button onClick={capturar} disabled={running} className="mt-4 h-12 rounded-2xl bg-brand px-6">
          {running ? <Loader2 className="animate-spin" /> : accel ? <RotateCw /> : <Smartphone />}
          {accel && !running ? "Capturar de nuevo" : "Capturar movimiento"}
        </Button>
      </div>
      {err && <ErrorBox msg={err} onRetry={capturar} />}
      <div className="grid grid-cols-3 gap-3">
        {(["x", "y", "z"] as const).map((k) => (
          <div key={k} className="rounded-3xl border border-border bg-card p-4 text-center shadow-soft">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Eje {k}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-primary">{live ? live[k].toFixed(2) : "—"}</p>
            <p className="text-[10px] text-muted-foreground">m/s²</p>
          </div>
        ))}
      </div>
      {accel && !running && <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-accent"><Check className="size-4" /> Última muestra válida guardada</p>}
    </div>
  );
}

function Dato({ icon: Icon, label, value, tone }: { icon: typeof MapPin; label: string; value: string | null; tone: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-3 text-center shadow-soft">
      <span className={`mx-auto grid size-10 place-items-center rounded-2xl ${tone}`}><Icon className="size-5" /></span>
      <p className="mt-2 text-base font-bold text-primary">{value ?? <Loader2 className="mx-auto size-4 animate-spin text-muted-foreground" />}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function Fila({ k, v }: { k: string; v: string | null }) {
  return (<><dt className="text-muted-foreground">{k}</dt><dd className={`text-right font-medium ${v ? "text-foreground" : "text-destructive"}`}>{v ?? "Falta"}</dd></>);
}

function ErrorBox({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
      <span>{msg}</span>
      <Button size="sm" variant="outline" className="rounded-xl" onClick={onRetry}><RotateCw /> Reintentar</Button>
    </div>
  );
}
