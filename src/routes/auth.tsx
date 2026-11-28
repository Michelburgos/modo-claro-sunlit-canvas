import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LogoMark } from "@/components/alertau/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Ingresar — AlertaU" },
      { name: "description", content: "Inicia sesión o crea tu cuenta en AlertaU." },
      { property: "og:title", content: "Ingresar — AlertaU" },
      { property: "og:description", content: "Tu campus, tu voz, tu alerta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "registro">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("¡Bienvenido de nuevo!");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) setSent(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      toast.error(msg.includes("Invalid login") ? "Correo o contraseña incorrectos" : msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-soft px-6 pt-16 pb-10">
      <div className="flex flex-col items-center text-center">
        <LogoMark className="size-20" />
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-primary">
          Alerta<span className="text-accent">U</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Tu campus, tu voz, tu alerta</p>
      </div>

      <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-soft">
        {sent ? (
          <div className="py-6 text-center">
            <Mail className="mx-auto size-10 text-accent" />
            <h2 className="mt-3 text-lg font-semibold">Revisa tu correo</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Te enviamos un enlace a <b>{email}</b> para confirmar tu cuenta.
            </p>
            <Button variant="ghost" className="mt-4" onClick={() => { setSent(false); setMode("login"); }}>
              Volver a iniciar sesión
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 rounded-2xl bg-muted p-1">
              {(["login", "registro"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl py-2 text-sm font-medium transition ${mode === m ? "bg-card text-primary shadow-soft" : "text-muted-foreground"}`}
                >
                  {m === "login" ? "Iniciar sesión" : "Crear cuenta"}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Correo institucional</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@universidad.edu" className="h-12 rounded-xl pl-10" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className="h-12 rounded-xl pl-10" />
                </div>
              </div>
              <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-brand text-base font-semibold shadow-float">
                {busy && <Loader2 className="animate-spin" />}
                {mode === "login" ? "Entrar" : "Crear cuenta"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
