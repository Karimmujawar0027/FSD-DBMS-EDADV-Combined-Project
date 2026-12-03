# SC2110 DBMS — Viva Q&A Cheat Sheet (`CivicCare`)

Quick reference for all team members covering ER design, functional dependencies, normalization proofs, MySQL schema constraints, data loading, and SQL query design.

---

### 1. ER Model & Weak Entity Design (Phase 2)
- **Q: Why is `SUB_CATEGORY` modeled as a weak entity of `CATEGORY`?**  
  **A:** Three sub-category names (`Encroachment`, `Potholes`, `Others`) appear under **multiple** parent categories (`180` unique `(Category, Sub Category)` pairs across `176` distinct strings). Therefore `Sub Category` cannot stand alone as a globally unique key; it depends on its owner `CATEGORY` via `(category_id, sub_category_name)`.
- **Q: Why are `STAFF` and `WARD` separate strong entities instead of nesting `STAFF` under `WARD`?**  
  **A:** Dataset profiling proved `512` of `1,206` staff names handle grievances across **multiple wards**. Thus `Staff Name` does not determine `Ward Name`, so both are independent strong entities linked through `GRIEVANCE`.
- **Q: How did you handle missing values in `Staff Name` (6 nulls) and `Grievance Status` (8 nulls)?**  
  **A:** Using **partial participation (`0..1`)** (`staff_id NULL`, `status_id NULL` in `grievances`). Keeping them `NULL` preserves source audit fidelity and prevents synthetic `"Unassigned"` records from distorting `COUNT` / staff workload averages.

---

### 2. Functional Dependencies & Candidate Keys (Phase 3)
- **Q: What are the candidate keys of the raw 11-column CSV relation $R$?**  
  **A:** Two candidate keys: `{Complaint ID}` (singleton, 100,000 unique) and `{Source File, Source Row ID}` (100,000 unique composite pairs across 6 CSV files).
- **Q: How do you prove `{Source File, Source Row ID}` is minimal?**  
  **A:** $\{Source\ File\}^+ = \{Source\ File\} \neq R$ (6 files span 100k rows), and $\{Source\ Row\ ID\}^+ = \{Source\ Row\ ID\} \neq R$ (row IDs `1, 2, ...` repeat across every yearly file). Neither proper subset determines $R$.
- **Q: Why was `Complaint ID` chosen as the Primary Key instead of `(Source File, Source Row ID)`?**  
  **A:** Single-column integer PKs (`BIGINT`) produce narrower B-Tree indexes and simpler single-column foreign keys/URL params (`/api/grievances/:id`), while `(source_file_id, source_row_id)` is retained as a `UNIQUE` alternate key for ETL lineage.
- **Q: What is the main transitive dependency in the raw table?**  
  **A:** `Complaint ID -> Grievance Date -> Year` (`0` mismatches between `YEAR(Grievance Date)` and `Year`). Since `Grievance Date` is not a superkey, storing `Year` independently violates 3NF.

---

### 3. Normalization (1NF → 2NF → 3NF → BCNF) (Phase 4)
- **Q: Did the raw CSV already satisfy 1NF?**  
  **A:** Yes for atomicity—every cell holds a single scalar value with no repeating groups, and `Source File` / `Source Row ID` are already split. Standardizing PKs and explicit SQL `NULL`s completes 1NF.
- **Q: Why did we omit `category_id` from the `grievances` table?**  
  **A:** `grievances` already has `sub_category_id`, and `sub_category_id -> category_id`. Storing both on `grievances` would introduce the transitive dependency `complaint_id -> sub_category_id -> category_id`, breaking 3NF and risking mismatched category/sub-category pairs.
- **Q: Are all 7 tables in BCNF? What about `sub_categories`?**  
  **A:** Yes. In `sub_categories(sub_category_id, category_id, sub_category_name)`, neither `sub_category_name -> category_id` (disproved by `Encroachment`, `Potholes`, `Others`) nor `category_id -> sub_category_name` holds. Every non-trivial FD has a superkey (`{sub_category_id}` or `{category_id, sub_category_name}`) on its LHS.
- **Q: How do you prove the decomposition is lossless and dependency-preserving?**  
  **A:** Every join between `grievances` and a lookup table uses that lookup table's `PRIMARY KEY` (Heath's Theorem; `LEFT JOIN` preserves the 6 null-staff and 8 null-status rows with `0` spurious tuples). All FDs are preserved locally via `PK`, `UNIQUE`, and the generated `grievance_year` column.

---

### 4. MySQL Schema & 100k Data Load (Phases 5 & 6)
- **Q: Why `BIGINT` for `complaint_id` and `MEDIUMTEXT` for `staff_remarks`?**  
  **A:** `Complaint ID` values range around `20,004,264`–`20,771,688` (`BIGINT` handles 64-bit growth cleanly), and `Staff Remarks` reach `~12,292` characters (`MEDIUMTEXT` stores up to 16 MB off-page without hitting InnoDB row-size limits).
- **Q: Why use `GENERATED ALWAYS AS (YEAR(grievance_date)) STORED` for `grievance_year`?**  
  **A:** MySQL computes `grievance_year` deterministically from `grievance_date` (so it can never go out of sync—preserving 3NF/BCNF) while allowing `INDEX idx_grievances_year` and `idx_grievances_ward_year` for fast year-based queries.
- **Q: Why `ON DELETE SET NULL` on `staff_id`/`status_id` vs. `ON DELETE RESTRICT` elsewhere?**  
  **A:** `staff_id` and `status_id` are nullable (`6` and `8` nulls in raw data), whereas mandatory FKs (`sub_category_id`, `ward_id`, `source_file_id`) are `NOT NULL`—MySQL rejects `ON DELETE SET NULL` on `NOT NULL` columns (`ERROR 1830`), and `RESTRICT` protects core taxonomy/ward records from accidental deletion.
- **Q: How does `generate_data_sql.js` load 100k rows cleanly and fast?**  
  **A:** Two-pass streaming RFC-4180 CSV parser handles multi-line/quoted remarks, escapes `\` before `'`/`\n`, inserts parent lookups first (keeping `FOREIGN_KEY_CHECKS=1`), and batches 500 `grievances` tuples per `INSERT` inside a single transaction.

---

### 5. REST APIs & SQL Query Suite (Phases 7–9)
- **Q: How does the Express backend prevent SQL injection?**  
  **A:** Every filter, limit, offset, and payload value uses `mysql2` parameterized `?` placeholders; `LIKE` terms escape `%`, `_`, and `\`; and dynamic `ORDER BY` columns map through a strict server-side allowlist (`SORT_COLUMN_MAP`).
- **Q: What happens when a `POST /api/grievances` request arrives?**  
  **A:** Inside a database transaction (`beginTransaction` → `commit` / `rollback`), it resolves or creates parent lookups (`category`, `(category_id, sub_category_name)`, `ward`, optional `staff`, `source_file`), locks/increments `source_row_id` and `complaint_id`, inserts into `grievances`, and returns `201 Created`.
- **Q: Which SQL concepts are demonstrated in `queries.sql`?**  
  **A:** Multi-table `INNER JOIN` + `LEFT JOIN` (preserving NULLs), `GROUP BY ... HAVING` (wards > 1,000, cross-ward staff > 1 ward), nested subqueries & CTEs (`WITH`), window functions (`ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`, `SUM() OVER ()`), reusable views (`vw_grievance_details`, `vw_ward_summary`), and `EXPLAIN` index diagnostics.
