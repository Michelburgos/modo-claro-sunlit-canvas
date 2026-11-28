import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Map, ListChecks, UserRound, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

const tabs = [
  { to: "/", label: "Mapa", icon: Map },
  { to: "/reportes", label: "Mis reportes", icon: ListChecks },
  { to: "/perfil", label: "Perfil", icon: UserRound },
] as const;

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);
  if (loading || !user)
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  return <>{children}</>;
}

export function AppShell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  return (
    <RequireAuth>
      <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background">
        <main className={`flex-1 ${nav ? "pb-24" : ""}`}>{children}</main>
        {nav && (
          <nav className="fixed inset-x-0 bottom-0 z-[1000] mx-auto max-w-md px-4 pb-4">
            <div className="grid grid-cols-3 rounded-3xl border border-border bg-card p-1.5 shadow-float">
              {tabs.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: true }}
                  className="flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium text-muted-foreground transition-colors data-[status=active]:bg-accent-soft data-[status=active]:text-primary"
                >
                  <Icon className="size-5" />
                  {label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </RequireAuth>
  );
}
