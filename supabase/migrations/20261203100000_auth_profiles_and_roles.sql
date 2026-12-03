-- =============================================================================
-- CivicCare — Supabase Auth Profiles, Citizen/Admin Roles & Grievance Ownership
-- =============================================================================

-- 1. Profiles table linked 1:1 to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email      TEXT NOT NULL UNIQUE,
  full_name  TEXT NOT NULL DEFAULT '',
  role       TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'admin')),
  ward_id    INTEGER NULL REFERENCES public.wards (ward_id)
             ON UPDATE CASCADE ON DELETE SET NULL,
  department TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_profiles_ward_id ON public.profiles (ward_id);

DROP TRIGGER IF EXISTS trg_profiles_set_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. Add optional citizen ownership column to grievances
ALTER TABLE public.grievances
  ADD COLUMN IF NOT EXISTS user_id UUID NULL REFERENCES auth.users (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_grievances_user_id ON public.grievances (user_id);

-- 3. Extend vw_grievance_details with user_id at the end (backwards-compatible)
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
  g.user_id
FROM public.grievances g
INNER JOIN public.sub_categories sc     ON g.sub_category_id = sc.sub_category_id
INNER JOIN public.categories c          ON sc.category_id    = c.category_id
INNER JOIN public.wards w               ON g.ward_id         = w.ward_id
INNER JOIN public.source_files sf       ON g.source_file_id  = sf.source_file_id
LEFT JOIN  public.staff st              ON g.staff_id        = st.staff_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id       = gs.status_id;

-- 4. Non-recursive admin helper for RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- 5. Automatically provision a citizen profile on Supabase Auth user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name TEXT;
  v_ward_text TEXT;
  v_ward_id   INTEGER;
BEGIN
  v_full_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''), '');
  v_ward_text := NULLIF(TRIM(NEW.raw_user_meta_data ->> 'ward_id'), '');

  IF v_ward_text IS NOT NULL AND v_ward_text ~ '^\d+$' THEN
    SELECT w.ward_id
      INTO v_ward_id
    FROM public.wards w
    WHERE w.ward_id = v_ward_text::INTEGER
    LIMIT 1;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, ward_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, NEW.id::TEXT || '@users.local'),
    v_full_name,
    'citizen',
    v_ward_id
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = CASE
          WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name
          ELSE public.profiles.full_name
        END,
        ward_id = COALESCE(EXCLUDED.ward_id, public.profiles.ward_id);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for any already-registered auth.users
INSERT INTO public.profiles (id, email, full_name, role)
SELECT
  u.id,
  COALESCE(u.email, u.id::TEXT || '@users.local'),
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data ->> 'full_name'), ''), ''),
  'citizen'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- 6. Row Level Security for profiles & admin grievance triage
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own profile or admin reads all" ON public.profiles;
CREATE POLICY "Users read own profile or admin reads all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users insert own citizen profile" ON public.profiles;
CREATE POLICY "Users insert own citizen profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'citizen');

DROP POLICY IF EXISTS "Users update own profile without escalating role" ON public.profiles;
CREATE POLICY "Users update own profile without escalating role"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = id
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Authenticated users can submit grievances" ON public.grievances;
CREATE POLICY "Authenticated users can submit grievances"
  ON public.grievances FOR INSERT
  TO authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins can update grievances" ON public.grievances;
CREATE POLICY "Admins can update grievances"
  ON public.grievances FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
