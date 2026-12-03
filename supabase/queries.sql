-- =============================================================================
-- CivicCare / SC2110 DBMS — Supabase PostgreSQL Analytical & Viva Query Suite
-- Target Database : Supabase PostgreSQL (public schema)
-- Run via psql    : psql "$SUPABASE_DB_URL" -f supabase/queries.sql
-- =============================================================================

-- =============================================================================
-- SECTION 1: Multi-Table INNER JOIN & LEFT JOIN Queries
-- =============================================================================

-- 1A. Full human-readable grievance listing (lossless 7-table join).
-- Preserves rows where staff_id or status_id is NULL via LEFT JOIN.
SELECT
  g.complaint_id,
  c.category_name,
  sc.sub_category_name,
  w.ward_name,
  COALESCE(gs.status_name, 'NULL / Unspecified') AS grievance_status,
  COALESCE(st.staff_name,  'NULL / Unassigned')  AS staff_name,
  g.grievance_date,
  g.grievance_year,
  sf.file_name AS source_file,
  g.source_row_id
FROM public.grievances g
INNER JOIN public.sub_categories sc     ON g.sub_category_id = sc.sub_category_id
INNER JOIN public.categories c          ON sc.category_id    = c.category_id
INNER JOIN public.wards w               ON g.ward_id         = w.ward_id
INNER JOIN public.source_files sf       ON g.source_file_id  = sf.source_file_id
LEFT JOIN  public.staff st              ON g.staff_id        = st.staff_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id       = gs.status_id
ORDER BY g.grievance_date DESC, g.complaint_id DESC
LIMIT 25;

-- 1B. Multi-category sub-category disambiguation check ('Encroachment',
-- 'Potholes', 'Others' across distinct parent categories).
SELECT
  sc.sub_category_name,
  c.category_name,
  COUNT(g.complaint_id) AS complaint_count
FROM public.sub_categories sc
INNER JOIN public.categories c ON sc.category_id    = c.category_id
LEFT JOIN  public.grievances g ON sc.sub_category_id = g.sub_category_id
WHERE sc.sub_category_name IN ('Encroachment', 'Potholes', 'Others')
GROUP BY sc.sub_category_name, c.category_name
ORDER BY sc.sub_category_name, complaint_count DESC;


-- =============================================================================
-- SECTION 2: GROUP BY + HAVING Aggregations
-- =============================================================================

-- 2A. Ward-level complaint volume & resolution rate.
SELECT
  w.ward_id,
  w.ward_name,
  COUNT(*) AS total_complaints,
  SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) AS resolved_complaints,
  ROUND(
    SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
    2
  ) AS resolution_rate_pct
FROM public.grievances g
INNER JOIN public.wards w               ON g.ward_id   = w.ward_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id = gs.status_id
GROUP BY w.ward_id, w.ward_name
HAVING COUNT(*) >= 1
ORDER BY total_complaints DESC;

-- 2B. Category performance summary ranked by resolution rate.
SELECT
  c.category_name,
  COUNT(*) AS total_complaints,
  SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) AS resolved_count,
  SUM(
    CASE
      WHEN gs.status_name IN ('Registered', 'In Progress', 'ReOpen', 'Long Term Solution')
      THEN 1 ELSE 0
    END
  ) AS open_count,
  ROUND(
    SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
    2
  ) AS resolution_rate_pct
FROM public.grievances g
INNER JOIN public.sub_categories sc     ON g.sub_category_id = sc.sub_category_id
INNER JOIN public.categories c          ON sc.category_id    = c.category_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id       = gs.status_id
GROUP BY c.category_id, c.category_name
HAVING COUNT(*) >= 1
ORDER BY resolution_rate_pct DESC, total_complaints DESC;

-- 2C. Cross-ward staff verification (staff assigned across > 1 ward).
SELECT
  st.staff_name,
  COUNT(DISTINCT g.ward_id) AS wards_covered,
  COUNT(*) AS total_assigned
FROM public.grievances g
INNER JOIN public.staff st ON g.staff_id = st.staff_id
GROUP BY st.staff_id, st.staff_name
HAVING COUNT(DISTINCT g.ward_id) > 1
ORDER BY wards_covered DESC, total_assigned DESC
LIMIT 20;


-- =============================================================================
-- SECTION 3: Nested Subqueries & Common Table Expressions (CTEs)
-- =============================================================================

-- 3A. Nested Subquery: Wards with strictly above-average complaint volume.
SELECT
  w.ward_name,
  COUNT(*) AS ward_complaints
FROM public.grievances g
INNER JOIN public.wards w ON g.ward_id = w.ward_id
GROUP BY w.ward_id, w.ward_name
HAVING COUNT(*) > (
  SELECT AVG(ward_totals.cnt)
  FROM (
    SELECT COUNT(*) AS cnt
    FROM public.grievances
    GROUP BY ward_id
  ) AS ward_totals
)
ORDER BY ward_complaints DESC;

-- 3B. CTE: Year-over-Year grievance volume & resolution comparison.
WITH yearly_summary AS (
  SELECT
    g.grievance_year AS yr,
    COUNT(*) AS total_complaints,
    SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) AS resolved_complaints
  FROM public.grievances g
  LEFT JOIN public.grievance_statuses gs ON g.status_id = gs.status_id
  GROUP BY g.grievance_year
)
SELECT
  curr.yr AS year,
  curr.total_complaints,
  prev.total_complaints AS prior_year_complaints,
  (curr.total_complaints - prev.total_complaints) AS yoy_delta,
  ROUND(curr.resolved_complaints * 100.0 / NULLIF(curr.total_complaints, 0), 2) AS resolution_rate_pct
FROM yearly_summary curr
LEFT JOIN yearly_summary prev ON curr.yr = prev.yr + 1
ORDER BY curr.yr ASC;


-- =============================================================================
-- SECTION 4: Window Functions (ROW_NUMBER, RANK, DENSE_RANK, Running Totals)
-- =============================================================================

-- 4A. Top 3 sub-categories per year using ROW_NUMBER() OVER (PARTITION BY ...).
WITH yearly_subcat_counts AS (
  SELECT
    g.grievance_year AS yr,
    c.category_name,
    sc.sub_category_name,
    COUNT(*) AS complaint_count
  FROM public.grievances g
  INNER JOIN public.sub_categories sc ON g.sub_category_id = sc.sub_category_id
  INNER JOIN public.categories c      ON sc.category_id    = c.category_id
  GROUP BY g.grievance_year, c.category_name, sc.sub_category_id, sc.sub_category_name
),
ranked_subcats AS (
  SELECT
    yr,
    category_name,
    sub_category_name,
    complaint_count,
    ROW_NUMBER() OVER (
      PARTITION BY yr
      ORDER BY complaint_count DESC, category_name ASC
    ) AS rank_in_year
  FROM yearly_subcat_counts
)
SELECT
  yr AS year,
  rank_in_year,
  category_name,
  sub_category_name,
  complaint_count
FROM ranked_subcats
WHERE rank_in_year <= 3
ORDER BY yr ASC, rank_in_year ASC;

-- 4B. Ward rankings by volume (DENSE_RANK) and resolution rate (RANK), plus
-- percentage share of total dataset via SUM() OVER ().
SELECT
  w.ward_name,
  COUNT(*) AS total_complaints,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS dataset_share_pct,
  ROUND(
    SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
    2
  ) AS resolution_rate_pct,
  DENSE_RANK() OVER (ORDER BY COUNT(*) DESC) AS volume_rank,
  RANK() OVER (
    ORDER BY (
      SUM(CASE WHEN gs.status_name IN ('Closed', 'Resolved') THEN 1 ELSE 0 END) * 100.0 / COUNT(*)
    ) DESC
  ) AS resolution_rank
FROM public.grievances g
INNER JOIN public.wards w               ON g.ward_id   = w.ward_id
LEFT JOIN  public.grievance_statuses gs ON g.status_id = gs.status_id
GROUP BY w.ward_id, w.ward_name
ORDER BY volume_rank ASC
LIMIT 20;


-- =============================================================================
-- SECTION 5: Reusable Views & PostgreSQL EXPLAIN Diagnostics
-- =============================================================================

SELECT * FROM public.vw_ward_summary ORDER BY total_complaints DESC LIMIT 10;
SELECT * FROM public.vw_grievance_details ORDER BY grievance_date DESC LIMIT 10;

-- Primary key lookup plan
EXPLAIN
SELECT complaint_id, grievance_date, grievance_year
FROM public.grievances
WHERE complaint_id = 20004264;

-- Composite index (ward_id, grievance_year) plan
EXPLAIN
SELECT ward_id, grievance_year, COUNT(*) AS cnt
FROM public.grievances
WHERE ward_id = 3 AND grievance_year = 2026
GROUP BY ward_id, grievance_year;

-- Composite index (status_id, grievance_date) plan
EXPLAIN
SELECT complaint_id, status_id, grievance_date
FROM public.grievances
WHERE status_id = 2
  AND grievance_date >= TIMESTAMP '2026-01-01 00:00:00'
ORDER BY grievance_date DESC
LIMIT 50;
