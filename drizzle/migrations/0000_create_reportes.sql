CREATE TABLE public.reportes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  categoria text NOT NULL CHECK (categoria IN ('Obstáculo','Infraestructura','Otro')),
  descripcion text NOT NULL CHECK (char_length(descripcion) BETWEEN 3 AND 1000),
  latitud double precision NOT NULL,
  longitud double precision NOT NULL,
  accel_x double precision NOT NULL,
  accel_y double precision NOT NULL,
  accel_z double precision NOT NULL,
  temperatura_c double precision NOT NULL,
  humedad_pct double precision NOT NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reportes TO authenticated;
GRANT ALL ON public.reportes TO service_role;
ALTER TABLE public.reportes ENABLE ROW LEVEL SECURITY;
CREATE INDEX reportes_user_created_idx ON public.reportes (user_id, created_at DESC);
CREATE POLICY "Usuarios ven reportes" ON public.reportes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuarios crean sus reportes" ON public.reportes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Usuarios editan sus reportes" ON public.reportes FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Usuarios borran sus reportes" ON public.reportes FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);