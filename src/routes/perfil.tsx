import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LogOut, Mail, CalendarDays, FileText } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/alertau/AppShell";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { fetchReportes, fmtFecha } from "@/lib/reportes";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Perfil — AlertaU" },
      { name: "description", content: "Tu cuenta en AlertaU." },
      { property: "og:title", content: "Perfil — AlertaU" },
      { property: "og:description", content: "Tu cuenta en AlertaU." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Perfil />
    </AppShell>
  ),
});

function Perfil() {
  const { user } = useAuth();
  const q = useQuery({ queryKey: ["reportes", user?.id], queryFn: () => fetchReportes(user?.id), enabled: !!user });
  const email = user?.email ?? "";
  const salir = async () => {
    await supabase.auth.signOut();
    toast.success("Sesión cerrada");
  };
  return (
    <div>
      <div className="rounded-b-[2.5rem] bg-brand px-6 pt-12 pb-16 text-center text-primary-foreground">
        <div className="mx-auto grid size-20 place-items-center rounded-full border-4 border-primary-foreground/40 bg-card text-3xl font-bold text-primary">
          {email.charAt(0).toUpperCase()}
        </div>
        <h1 className="mt-3 truncate text-lg font-semibold">{email.split("@")[0]}</h1>
        <p className="text-sm opacity-80">Miembro de la comunidad AlertaU</p>
      </div>
      <div className="-mt-10 space-y-3 px-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-soft">
          <span className="grid size-10 place-items-center rounded-2xl bg-accent-soft"><FileText className="size-5 text-accent" /></span>
          <div><p className="text-2xl font-bold text-primary">{q.data?.length ?? "–"}</p><p className="text-xs text-muted-foreground">Reportes enviados</p></div>
        </div>
        <div className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-soft">
          <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-sm"><Mail className="size-4 text-muted-foreground" /><span className="truncate">{email}</span></p>
          {user?.created_at && <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 text-sm"><CalendarDays className="size-4 text-muted-foreground" />Desde {fmtFecha(user.created_at)}</p>}
        </div>
        <Button variant="outline" onClick={salir} className="h-12 w-full rounded-2xl border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive">
          <LogOut /> Cerrar sesión
        </Button>
        <p className="pt-2 text-center text-xs text-muted-foreground">Tu campus, tu voz, tu alerta</p>
      </div>
    </div>
  );
}
