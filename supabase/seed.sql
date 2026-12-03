-- =============================================================================
-- CivicCare / SC2110 DBMS — Supabase PostgreSQL Seed Data (seed.sql)
-- Idempotent seed script for lookup tables and demonstration Solapur grievances.
-- Run via Supabase CLI:
--   npx supabase db push --remote --include-seed
-- =============================================================================

-- 1. Categories
INSERT INTO public.categories (category_id, category_name) VALUES
  (1, 'Roads & Potholes'),
  (2, 'Garbage & Sanitation'),
  (3, 'Water Leakage & Supply'),
  (4, 'Streetlights & Electrical'),
  (5, 'Drainage & Sewage'),
  (6, 'Public Infrastructure'),
  (7, 'Encroachment & Traffic')
ON CONFLICT (category_id) DO UPDATE
  SET category_name = EXCLUDED.category_name;

-- 2. Sub-categories (includes shared names across parent categories for 3NF demo)
INSERT INTO public.sub_categories (sub_category_id, category_id, sub_category_name) VALUES
  (1,  1, 'Potholes'),
  (2,  1, 'Uneven Footpath Pavers'),
  (3,  1, 'Damaged Road Divider'),
  (4,  2, 'Overflowing Waste Bin'),
  (5,  2, 'Illegal Dumping'),
  (6,  2, 'Missed Door-to-Door Collection'),
  (7,  3, 'Pipeline Leakage'),
  (8,  3, 'Low Supply Pressure'),
  (9,  4, 'Non-Functional LED Streetlight'),
  (10, 4, 'Damaged Traffic Signal'),
  (11, 5, 'Clogged Stormwater Drain'),
  (12, 5, 'Missing Manhole Cover'),
  (13, 6, 'Damaged Bus Shelter'),
  (14, 6, 'Park Railing & Lighting'),
  (15, 7, 'Encroachment'),
  (16, 1, 'Encroachment'),
  (17, 5, 'Others'),
  (18, 6, 'Others')
ON CONFLICT (sub_category_id) DO UPDATE
  SET category_id = EXCLUDED.category_id,
      sub_category_name = EXCLUDED.sub_category_name;

-- 3. Solapur Municipal Wards
INSERT INTO public.wards (ward_id, ward_name) VALUES
  (1,  'Ward 1 — Vijapur Road'),
  (2,  'Ward 4 — Hotgi Road'),
  (3,  'Ward 7 — Saat Rasta & Civil Lines'),
  (4,  'Ward 9 — Railway Lines'),
  (5,  'Ward 12 — Jule Solapur'),
  (6,  'Ward 15 — Akkalkot Road'),
  (7,  'Ward 18 — Siddheshwar Peth'),
  (8,  'Ward 21 — Bhavani Peth'),
  (9,  'Ward 24 — Ashok Chowk'),
  (10, 'Ward 26 — Majrewadi')
ON CONFLICT (ward_id) DO UPDATE
  SET ward_name = EXCLUDED.ward_name;

-- 4. Staff
INSERT INTO public.staff (staff_id, staff_name) VALUES
  (1, 'Rajesh Deshmukh'),
  (2, 'Sneha Kulkarni'),
  (3, 'Prashant Shinde'),
  (4, 'Meera Joshi'),
  (5, 'Vikram Patil'),
  (6, 'Anita Pawar')
ON CONFLICT (staff_id) DO UPDATE
  SET staff_name = EXCLUDED.staff_name;

-- 5. Canonical Grievance Statuses
INSERT INTO public.grievance_statuses (status_id, status_name) VALUES
  (1, 'Registered'),
  (2, 'In Progress'),
  (3, 'Resolved'),
  (4, 'Closed'),
  (5, 'ReOpen'),
  (6, 'Long Term Solution'),
  (7, 'Rejected'),
  (8, 'Non Relevant')
ON CONFLICT (status_id) DO UPDATE
  SET status_name = EXCLUDED.status_name;

-- 6. Source Files
INSERT INTO public.source_files (source_file_id, file_name, dataset_year) VALUES
  (1, 'Dataset 2020.csv', 2020),
  (2, 'Dataset 2021.csv', 2021),
  (3, 'Dataset 2022.csv', 2022),
  (4, 'Dataset 2023.csv', 2023),
  (5, 'Dataset 2024.csv', 2024),
  (6, 'Ward-level grievances filed in 2025.csv', 2025),
  (7, 'CivicCare Web Portal 2026', 2026)
ON CONFLICT (source_file_id) DO UPDATE
  SET file_name = EXCLUDED.file_name,
      dataset_year = EXCLUDED.dataset_year;

-- 7. Demonstration Grievances (2020–2026 across all 10 Solapur wards)
INSERT INTO public.grievances (
  complaint_id,
  source_file_id,
  source_row_id,
  sub_category_id,
  ward_id,
  staff_id,
  status_id,
  grievance_date,
  staff_remarks
) VALUES
  (20004264, 1, 101, 1,  3, 1, 4, TIMESTAMP '2020-07-14 10:15:00', 'Pothole patch completed near Civil Lines chowk.'),
  (20018410, 2, 204, 7,  1, 2, 3, TIMESTAMP '2021-03-22 09:30:00', '150mm CI distribution joint sealed and pressure checked.'),
  (20091233, 3, 318, 4,  5, 3, 4, TIMESTAMP '2022-08-05 14:45:00', 'Secondary bin cleared and extra compactor trip scheduled.'),
  (20154012, 4, 412, 11, 7, 4, 3, TIMESTAMP '2023-07-19 11:20:00', 'Stormwater chamber desilted and grating welded.'),
  (20248810, 5, 519, 9,  2, 5, 6, TIMESTAMP '2024-09-11 18:10:00', 'Feeder cable replacement approved under annual LED upgrade.'),
  (20510342, 6, 610, 15, 4, 1, 3, TIMESTAMP '2025-02-18 12:05:00', 'Footpath encroachment cleared with ward enforcement team.'),
  (20612001, 7, 1,   1,  3, 1, 2, TIMESTAMP '2026-11-24 09:15:00', 'Deep carriageway pothole near Saat Rasta Chowk; asphalt crew active.'),
  (20612002, 7, 2,   7,  1, 2, 3, TIMESTAMP '2026-11-18 07:45:00', 'Main distribution water pipeline leakage near Vijapur Road resolved in 34h.'),
  (20612003, 7, 3,   4,  5, 3, 1, TIMESTAMP '2026-11-29 08:30:00', 'Overflowing secondary waste collection bin at Jule Solapur.'),
  (20612004, 7, 4,   9,  2, 5, 1, TIMESTAMP '2026-11-30 19:20:00', 'Six consecutive LED streetlights non-functional on Hotgi Road.'),
  (20612005, 7, 5,   11, 7, 4, 3, TIMESTAMP '2026-11-15 10:05:00', 'Clogged stormwater drain in Siddheshwar Peth cleared.'),
  (20612006, 7, 6,   13, 4, 6, 2, TIMESTAMP '2026-11-26 11:10:00', 'Damaged bus shelter roof & seating at Railway Lines Stop under repair.'),
  (20612007, 7, 7,   2,  6, 1, 3, TIMESTAMP '2026-11-11 12:00:00', 'Uneven paver blocks on Akkalkot Road walkway leveled.'),
  (20612008, 7, 8,   12, 8, 4, 2, TIMESTAMP '2026-11-30 10:15:00', 'Open sewer inspection chamber cover missing at Bhavani Peth; precast cover dispatched.'),
  (20612009, 7, 9,   8,  9, NULL, 1, TIMESTAMP '2026-11-30 09:00:00', 'Low morning water supply pressure at Ashok Chowk; awaiting staff assignment.'),
  (20612010, 7, 10,  14, 10, 6, NULL, TIMESTAMP '2026-11-16 17:40:00', 'Majrewadi Civic Park railing & gate lamp repair logged; status pending sync.'),
  (20612011, 7, 11,  3,  1, 1, 2, TIMESTAMP '2026-12-01 11:10:00', 'Damaged median divider near Vijapur Road Sector 4; temporary cones placed.'),
  (20612012, 7, 12,  5,  6, 3, 1, TIMESTAMP '2026-12-01 16:45:00', 'Construction debris dumping reported behind Akkalkot Road Market Yard.'),
  (20612013, 7, 13,  10, 3, 5, 3, TIMESTAMP '2026-11-28 08:20:00', 'Traffic signal amber relay replaced at Saat Rasta Junction.'),
  (20612014, 7, 14,  6,  5, 3, 4, TIMESTAMP '2026-11-27 07:50:00', 'Door-to-door waste van route synced for Jule Solapur Sector 3.')
ON CONFLICT (complaint_id) DO UPDATE
  SET sub_category_id = EXCLUDED.sub_category_id,
      ward_id = EXCLUDED.ward_id,
      staff_id = EXCLUDED.staff_id,
      status_id = EXCLUDED.status_id,
      grievance_date = EXCLUDED.grievance_date,
      staff_remarks = EXCLUDED.staff_remarks;

-- Synchronize IDENTITY sequences so future INSERTs never collide with seeded IDs
SELECT setval(pg_get_serial_sequence('public.categories', 'category_id'), COALESCE((SELECT MAX(category_id) FROM public.categories), 1), true);
SELECT setval(pg_get_serial_sequence('public.sub_categories', 'sub_category_id'), COALESCE((SELECT MAX(sub_category_id) FROM public.sub_categories), 1), true);
SELECT setval(pg_get_serial_sequence('public.wards', 'ward_id'), COALESCE((SELECT MAX(ward_id) FROM public.wards), 1), true);
SELECT setval(pg_get_serial_sequence('public.staff', 'staff_id'), COALESCE((SELECT MAX(staff_id) FROM public.staff), 1), true);
SELECT setval(pg_get_serial_sequence('public.grievance_statuses', 'status_id'), COALESCE((SELECT MAX(status_id) FROM public.grievance_statuses), 1), true);
SELECT setval(pg_get_serial_sequence('public.source_files', 'source_file_id'), COALESCE((SELECT MAX(source_file_id) FROM public.source_files), 1), true);
SELECT setval(pg_get_serial_sequence('public.grievances', 'complaint_id'), COALESCE((SELECT MAX(complaint_id) FROM public.grievances), 1), true);
