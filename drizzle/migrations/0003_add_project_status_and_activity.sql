ALTER TABLE public.designs
  ADD COLUMN status TEXT NOT NULL DEFAULT 'Pending';

ALTER TABLE public.designs
  ADD CONSTRAINT designs_status_check
  CHECK (status IN ('Pending', 'In Progress', 'Completed'));

CREATE INDEX designs_user_id_status_idx
  ON public.designs (user_id, status);

CREATE TABLE public.design_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  design_id UUID REFERENCES public.designs(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('created', 'updated', 'duplicated', 'downloaded')),
  design_title TEXT NOT NULL,
  design_type TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX design_activity_user_created_idx
  ON public.design_activity (user_id, created_at DESC);
CREATE INDEX design_activity_design_id_idx
  ON public.design_activity (design_id);

GRANT SELECT, INSERT ON public.design_activity TO authenticated;
GRANT ALL ON public.design_activity TO service_role;
ALTER TABLE public.design_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can read their own design activity"
  ON public.design_activity FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Students can add their own design activity"
  ON public.design_activity FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));