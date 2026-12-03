# CivicCare Backend & SC2110 DBMS Module

Node.js + Express + MySQL (`mysql2/promise`) backend powering **CivicCare** (`FSD-DBMS-EDADV-Combined-Project`), backed by the normalized 100,000-row grievance dataset (`Merged_Dataset_2020-2025_100k.csv`, 2020–2025).

---

## 1. Directory Structure

```text
backend/
├── .env.example                    # MySQL & Express environment template
├── .gitignore
├── package.json
├── README.md
├── docs/
│   ├── phase2-er-model.md          # Dataset audit & ER model (Mermaid + ASCII)
│   ├── phase3-fds-and-keys.md      # Functional dependencies, closures, anomalies
│   ├── phase4-normalization.md     # 1NF -> 2NF -> 3NF -> BCNF & lossless proofs
│   ├── phase6-data-loading.md      # Bulk SQL generation & verification guide
│   └── viva-prep.md                # Team SC2110 DBMS viva Q&A cheat sheet
├── scripts/
│   └── generate_data_sql.js        # Streaming RFC-4180 CSV -> batched data.sql
├── sql/
│   ├── schema.sql                  # Phase 5 MySQL DDL (InnoDB, utf8mb4, 7 tables)
│   ├── data.sql                    # Phase 6 output target (generated from CSV)
│   └── queries.sql                 # Phase 9 viva & demo SQL query suite
└── src/
    ├── app.js                      # Express app (CORS, JSON, logger, routes, errors)
    ├── server.js                   # Server bootstrap & graceful pool shutdown
    ├── config/
    │   ├── env.js                  # Validated environment config
    │   └── db.js                   # mysql2/promise connection pool & ping helper
    ├── middleware/
    │   ├── cors.js                 # Origin-validated CORS policy
    │   ├── logger.js               # HTTP request/latency logger
    │   └── errorHandler.js         # AppError, 404 handler, centralized error JSON
    ├── validators/
    │   ├── grievance.validator.js  # CRUD, filter, sort, & pagination validation
    │   └── analytics.validator.js  # Analytics query validation
    ├── services/
    │   ├── grievance.service.js    # Parameterized CRUD SQL & transactional lookups
    │   └── analytics.service.js    # Parameterized EDADV aggregation queries
    ├── controllers/
    │   ├── grievance.controller.js
    │   └── analytics.controller.js
    └── routes/
        ├── index.js                # /api mount router
        ├── health.routes.js        # GET /api/health
        ├── grievance.routes.js     # /api/grievances CRUD endpoints
        └── analytics.routes.js     # /api/analytics/* endpoints
```

---

## 2. Setup Instructions (`schema.sql` → `data.sql` → `.env` → Server)

### Prerequisites
- **Node.js** `>= 20.9.0`
- **MySQL** `8.0+`
- Dataset file: `Merged_Dataset_2020-2025_100k.csv`

### Step 1 — Create Normalized MySQL Schema (`schema.sql`)
```bash
# Linux / macOS / Git Bash / cmd.exe
mysql -u root -p < backend/sql/schema.sql

# Windows PowerShell
Get-Content -Raw backend/sql/schema.sql | mysql -u root -p
```

### Step 2 — Generate & Load `data.sql` (100,000 rows)
```bash
cd backend
npm install
npm run generate:data -- --input path/to/Merged_Dataset_2020-2025_100k.csv

# Load generated data into civiccare_db:
# Git Bash / cmd.exe:
mysql -u root -p civiccare_db < sql/data.sql
# Windows PowerShell:
Get-Content -Raw sql/data.sql | mysql -u root -p civiccare_db
```

### Step 3 — Configure Environment Variables (`.env`)
```bash
cd backend
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
```
Update `DB_USER`, `DB_PASSWORD`, `DB_NAME=civiccare_db`, `PORT=5000`, and `CORS_ORIGIN=http://localhost:3000` in `backend/.env`.

### Step 4 — Start the Backend Server
```bash
cd backend
npm run dev    # watch mode (development)
# or:
npm start      # standard start
```

---

## 3. API Endpoint Reference

### System Health
| Method | Endpoint | Description | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Verifies Express server status and MySQL `ping()` + `SELECT 1` | `200`, `503` |

### Grievances CRUD, Filtering & Search (Phase 7)
| Method | Endpoint | Query / Body Parameters | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/grievances` | `page` (1), `limit` (20, max 100), `year`, `category`, `subCategory`, `ward`, `status`, `staff`, `search`, `sortBy`, `order` | Paginated, filtered, and sorted grievance list with total count & pagination metadata | `200`, `400` |
| `GET` | `/api/grievances/:id` | `:id` (`Complaint ID` `BIGINT`) | Fetch single grievance with joined Category, Sub-Category, Ward, Status, Staff, Source File | `200`, `400`, `404` |
| `POST` | `/api/grievances` | JSON: `category`, `subCategory`, `ward`, optional `complaintId`, `status`, `staffName`, `staffRemarks`, `grievanceDate`, `sourceFile` | Transactional insert resolving/creating lookup IDs and generating next `source_row_id` | `201`, `400`, `409` |
| `PATCH` | `/api/grievances/:id` | JSON: any of `status`, `staffRemarks`, `staffName` | Updates status, remarks, or assigned staff (`null` allowed for unassigning) | `200`, `400`, `404` |
| `DELETE` | `/api/grievances/:id` | `:id` (`Complaint ID` `BIGINT`) | Deletes grievance record by `Complaint ID` | `200`, `400`, `404` |

### DBMS & EDADV Analytics (Phase 8)
| Method | Endpoint | Query Parameters | Description | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/analytics/summary` | Optional `year` | Total complaints, open vs. closed/resolved counts, resolution rate %, status & YoY breakdowns | `200`, `400` |
| `GET` | `/api/analytics/by-category` | Optional `year` | Counts, resolved counts, resolution rates, and % shares by Category & `(Category, Sub Category)` | `200`, `400` |
| `GET` | `/api/analytics/by-ward` | `limit` (default `10`, max `200`), optional `year` | Top N wards by volume with full 8-status + NULL breakdown and resolution rate | `200`, `400` |
| `GET` | `/api/analytics/trends` | Optional `year`, `granularity` (`both`, `monthly`, `yearly`) | Time-series monthly (`YYYY-MM`) and yearly (2020–2025) counts & closures | `200`, `400` |
| `GET` | `/api/analytics/staff-performance` | `limit` (default `15`), `minComplaints` (default `1`), optional `year` | Top staff by handled volume, closure rate %, wards covered, plus unassigned count | `200`, `400` |

---

## 4. Schema-to-API Table Mapping

| MySQL Table (`schema.sql`) | Cardinality (100k CSV) | Role in API Queries |
|---|---|---|
| `grievances` | 100,000 rows | Core fact/complaint table (`complaint_id` PK, `grievance_year` generated column, `MEDIUMTEXT` remarks) |
| `categories` | 31 rows | Joined via `sub_categories` for category filters, `/by-category`, and CRUD lookup resolution |
| `sub_categories` | 180 `(category_id, sub_category_name)` pairs | Disambiguates `Encroachment`, `Potholes`, `Others` per parent category |
| `wards` | 198 rows | Joined via `ward_id` for ward filters and `/by-ward` volume & resolution rankings |
| `staff` | 1,206 rows | `LEFT JOIN` via nullable `staff_id` (preserves 6 unassigned rows); powers `/staff-performance` |
| `grievance_statuses` | 8 canonical statuses | `LEFT JOIN` via nullable `status_id` (preserves 8 null rows); enforces `CHECK` domain integrity |
| `source_files` | 6 yearly CSVs | Joined via `source_file_id` + `(source_file_id, source_row_id)` alternate unique key |
