# Phase 6 — Data Cleaning, Batched SQL Generation & Verification

**Course:** SC2110 — Database Management Systems  
**Project:** CivicCare (`FSD-DBMS-EDADV-Combined-Project`)  
**Generator Script:** `backend/scripts/generate_data_sql.js`  
**Output Target:** `backend/sql/data.sql`

---

## 1. Pipeline Overview (`generate_data_sql.js`)

The streaming Node.js pipeline reads `Merged_Dataset_2020-2025_100k.csv` in two low-memory passes using a custom RFC-4180 CSV parser (handling embedded commas, `""` quotes, UTF-8 BOM, and multi-line `Staff Remarks` up to 12,292+ characters):

1. **Composite Sub-Category Lookup:** Keys sub-categories by `(category_id, sub_category_name)` so shared labels (`Encroachment`, `Potholes`, `Others`) map accurately to their parent category (`180` pairs across `176` distinct names).
2. **NULL Preservation (`staff_id`, `status_id`, `staff_remarks`):** Empty/null fields map to SQL `NULL` (preserving the 6 missing `Staff Name` rows, 8 missing `Grievance Status` rows, and 6 missing `Staff Remarks` rows). Pass `--default-null-status Registered` only if your team decides to coalesce null statuses during load.
3. **Timestamp Normalization:** Converts nanosecond CSV timestamps (`2025-02-15 01:50:00.000000000`) to MySQL `DATETIME` (`2025-02-15 01:50:00`), letting `grievance_year` auto-compute via `schema.sql`'s `STORED` generated column.
4. **MySQL Literal Escaping:** Escapes backslashes (`\\`), single quotes (`\'`), double quotes (`\"`), null bytes (`\0`), tabs (`\t`), and `\r`/`\n` inside `Staff Remarks`.
5. **FK-Safe Batched `INSERT`s:** Inserts parent tables (`categories`, `sub_categories`, `wards`, `staff`, `grievance_statuses`, `source_files`) first with deterministic surrogate IDs, then streams `grievances` in 500-row batched `INSERT`s inside a single transaction (`SET autocommit = 0; START TRANSACTION; ... COMMIT;`).

---

## 2. Generation & MySQL Execution Commands

### Step A — Generate `backend/sql/data.sql` from the CSV
```bash
cd backend
npm run generate:data -- --input ../Dataset/Merged_Dataset_2020-2025_100k.csv
# Optional flags:
#   --batch-size 500              (rows per multi-row INSERT; default 500)
#   --default-null-status Registered
```

### Step B — Execute `schema.sql` then `data.sql` in MySQL
```bash
# 1. Create database and normalized tables
mysql -u root -p < backend/sql/schema.sql

# 2. Load all lookup tables and 100,000 grievance rows
mysql -u root -p civiccare_db < backend/sql/data.sql
```
*(PowerShell note: in Windows PowerShell, `<` input redirection is reserved—use `Get-Content -Raw backend/sql/schema.sql | mysql -u root -p` or run inside `cmd.exe` / Git Bash / `mysql -e "source ..."`.)*

---

## 3. Post-Load Verification SQL

Run the following verification query in MySQL after loading `data.sql`:

```sql
USE civiccare_db;

SELECT 'categories'         AS table_name, COUNT(*) AS row_count FROM categories
UNION ALL
SELECT 'sub_categories'     AS table_name, COUNT(*) AS row_count FROM sub_categories
UNION ALL
SELECT 'wards'              AS table_name, COUNT(*) AS row_count FROM wards
UNION ALL
SELECT 'staff'              AS table_name, COUNT(*) AS row_count FROM staff
UNION ALL
SELECT 'grievance_statuses' AS table_name, COUNT(*) AS row_count FROM grievance_statuses
UNION ALL
SELECT 'source_files'       AS table_name, COUNT(*) AS row_count FROM source_files
UNION ALL
SELECT 'grievances'         AS table_name, COUNT(*) AS row_count FROM grievances;

-- Verify expected NULL counts and multi-category sub-category disambiguation
SELECT
  COUNT(*) AS total_grievances,
  SUM(staff_id IS NULL) AS null_staff_rows,
  SUM(status_id IS NULL) AS null_status_rows,
  SUM(staff_remarks IS NULL) AS null_remarks_rows,
  MIN(grievance_year) AS min_year,
  MAX(grievance_year) AS max_year
FROM grievances;
```

**Expected Verification Counts:**
- `categories`: **31**
- `sub_categories`: **180**
- `wards`: **198**
- `staff`: **1,206**
- `grievance_statuses`: **8**
- `source_files`: **6**
- `grievances`: **100,000** (`null_staff_rows = 6`, `null_status_rows = 8`, `null_remarks_rows = 6`, `min_year = 2020`, `max_year = 2025`)

---

## 4. Large File Handling Note for Git / GitHub

The generated `backend/sql/data.sql` for 100,000 rows (with long `Staff Remarks`) can exceed **30–50+ MB**. Keep `backend/scripts/generate_data_sql.js` committed in the repository as the reproducible source of truth, and either:
- Add `backend/sql/data.sql` (once generated) to `.gitignore` so contributors generate it locally from the CSV, **or**
- Track it via **Git LFS** (`git lfs track "backend/sql/data.sql"`) if your submission requires the raw `.sql` artifact in git history.
