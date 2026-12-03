-- =============================================================================
-- CivicCare — User-Submitted Issues & Account Ownership (Supabase Migration)
-- Extends public.grievances with report fields, reference IDs, and private/public RLS.
-- =============================================================================

-- 1. Sequence for portal-submitted source_row_id values
CREATE SEQUENCE IF NOT EXISTS public.portal_source_row_seq
  AS INTEGER
  START WITH 1000
  INCREMENT BY 1;

-- 2. Extend public.grievances for web-portal submissions while preserving 3NF FKs
ALTER TABLE public.grievances
  ALTER COLUMN source_file_id SET DEFAULT 7,
  ADD COLUMN IF NOT EXISTS reference_id     TEXT NULL,
  ADD COLUMN IF NOT EXISTS title            TEXT NULL,
  ADD COLUMN IF NOT EXISTS description      TEXT NULL,
  ADD COLUMN IF NOT EXISTS severity         TEXT NOT NULL DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS address          TEXT NULL,
  ADD COLUMN IF NOT EXISTS latitude         DOUBLE PRECISION NULL,
  ADD COLUMN IF NOT EXISTS longitude        DOUBLE PRECISION NULL,
  ADD COLUMN IF NOT EXISTS is_anonymous     BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_public        BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS attachment_names TEXT[] NOT NULL DEFAULT '{}';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_grievances_severity_valid'
  ) THEN
    ALTER TABLE public.grievances
      ADD CONSTRAINT chk_grievances_severity_valid
      CHECK (severity IN ('low', 'medium', 'high', 'critical'));
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_grievances_reference_id
  ON public.grievances (reference_id)
  WHERE reference_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_grievances_is_public
  ON public.grievances (is_public);

-- Backfill reference_id for any existing rows that lack one
UPDATE public.grievances
SET reference_id =
  'CC-SOL-' ||
  EXTRACT(YEAR FROM grievance_date)::TEXT ||
  '-' ||
  LPAD(complaint_id::TEXT, GREATEST(4, LENGTH(complaint_id::TEXT)), '0')
WHERE reference_id IS NULL;

-- 3. Trigger to auto-populate portal defaults and reference_id on INSERT
CREATE OR REPLACE FUNCTION public.prepare_grievance_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.source_file_id IS NULL THEN
    NEW.source_file_id := 7;
  END IF;

  IF NEW.source_row_id IS NULL THEN
    NEW.source_row_id := nextval('public.portal_source_row_seq');
  END IF;

  IF NEW.status_id IS NULL AND NEW.user_id IS NOT NULL THEN
    NEW.status_id := 1; -- Registered
  END IF;

  IF NEW.grievance_date IS NULL THEN
    NEW.grievance_date := CURRENT_TIMESTAMP;
  END IF;

  IF NEW.reference_id IS NULL THEN
    NEW.reference_id :=
      'CC-SOL-' ||
      EXTRACT(YEAR FROM NEW.grievance_date)::TEXT ||
      '-' ||
      LPAD(NEW.complaint_id::TEXT, GREATEST(4, LENGTH(NEW.complaint_id::TEXT)), '0');
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_grievances_prepare_insert ON public.grievances;
CREATE TRIGGER trg_grievances_prepare_insert
  BEFORE INSERT ON public.grievances
  FOR EACH ROW
  EXECUTE FUNCTION public.prepare_grievance_insert();

-- 4. Update vw_grievance_details (preserving existing column order, appending new fields)
CREATE OR REPLACE VIEW public.vw_grievance_details
WITH (security_invoker = true) AS
SELECT
  g.complaint_id,
  c.category_name      AS category,
  sc.sub_category_name AS sub_category,
  g.grievance_date,
  w.ward_name,
  gs.status_name       AS grievance_status,
  g.staff_remarks,
  st.staff_name,
  g.grievance_year     AS year,
  sf.file_name         AS source_file,
  g.source_row_id,
  g.user_id,
  g.reference_id,
  g.title,
  g.description,
  g.severity,
  g.address,
  g.latitude,
  g.longitude,
  g.is_anonymous,
  g.is_public,
  g.attachment_names,
  g.created_at
FROM public.grievances g
INNER JOIN public.sub_categories sc     ON g.sub_category_id = sc.sub_category_id
INNER JOIN public.categories c          ON sc.category_id    = c.category_id
INNER JOIN public.wards w               ON g.ward_id         = w.ward_id
INNER JOIN public.source_files sf       ON g.source_file_id  = sf.source_file_id
LEFT JOIN  public.staff st              ON g.staff_id        = st.staff_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id       = gs.status_id;

-- 5. Update RLS on public.grievances so private reports stay scoped to owner + admin
DROP POLICY IF EXISTS "Public read grievances" ON public.grievances;
CREATE POLICY "Public read public grievances or own or admin"
  ON public.grievances FOR SELECT
  TO anon, authenticated
  USING (
    is_public = true
    OR auth.uid() = user_id
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Authenticated users can submit grievances" ON public.grievances;
CREATE POLICY "Authenticated users can submit own grievances"
  ON public.grievances FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR public.is_admin()
  );
