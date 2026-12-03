# Phase 2 — Dataset Audit & Entity-Relationship (ER) Model

**Course:** SC2110 — Database Management Systems  
**Project:** CivicCare (`FSD-DBMS-EDADV-Combined-Project`)  
**Source Dataset:** `Merged_Dataset_2020-2025_100k.csv` (100,000 rows × 11 columns)  
**Target RDBMS:** MySQL (to be implemented in `backend/sql/schema.sql` and `backend/sql/data.sql` in later phases)

---

## 1. Dataset Profiling & Data Quality Summary

### 1.1 Schema Inventory (`Merged_Dataset_2020-2025_100k.csv`)

| # | Column Name | Observed Non-Nulls | Nulls | Distinct Values | Key / Role Observations |
|---|-------------|--------------------|-------|-----------------|-------------------------|
| 1 | `Complaint ID` | 100,000 | 0 | 100,000 | **Primary Candidate Key** (0 duplicates) |
| 2 | `Category` | 100,000 | 0 | 31 | Top-level civic complaint domain |
| 3 | `Sub Category` | 100,000 | 0 | 176 | 3 labels (`Encroachment`, `Potholes`, `Others`) repeat under multiple `Category` values |
| 4 | `Grievance Date` | 100,000 | 0 | — | Timestamp/date when grievance was filed (2020–2025) |
| 5 | `Ward Name` | 100,000 | 0 | 198 | Municipal ward identifier/name |
| 6 | `Grievance Status` | 99,992 | **8** | 8 | Lifecycle state (`Closed`, `In Progress`, etc.) |
| 7 | `Staff Remarks` | 99,994 | **6** | — | Free-text resolution/inspection note |
| 8 | `Staff Name` | 99,994 | **6** | 1,206 | 512 of 1,206 staff names appear across multiple wards |
| 9 | `Year` | 100,000 | 0 | 6 | Spans 2020–2025; matches `YEAR(Grievance Date)` with **0 mismatches** |
| 10 | `Source File` | 100,000 | 0 | 6 | `Dataset 2020.csv` … `Dataset 2024.csv`, `Ward-level grievances filed in 2025.csv` |
| 11 | `Source Row ID` | 100,000 | 0 | — | Composite `(Source File, Source Row ID)` has **100,000 unique pairs** (**Alternate Candidate Key**) |

---

### 1.2 Critical Data Anomalies & Quality Findings

1. **Dual Candidate Keys in the Flat Relation:**
   - `{Complaint ID}` uniquely identifies all 100,000 rows (`0` duplicates, `0` nulls).
   - `{Source File, Source Row ID}` also uniquely identifies all 100,000 rows across the 6 yearly source CSV files (`0` duplicate pairs).
2. **Multi-Category Sub-Category Collision (3 Shared Labels):**
   - Three `Sub Category` values (`Encroachment`, `Potholes`, `Others`) appear under **more than one** `Category`.
   - Therefore, `Sub Category` alone does **not** functionally determine `Category` ($\text{Sub Category} \not\rightarrow \text{Category}$). Treating `Sub Category` as an independent lookup keyed solely by name would corrupt category ownership.
3. **Cross-Ward Staff Mobility (512 / 1,206 Staff Names):**
   - Out of `1,206` unique `Staff Name` values, `512` (`42.45%`) handle grievances across **multiple wards**.
   - Therefore, `Staff` is **not** subordinate to `Ward` ($\text{Staff Name} \not\rightarrow \text{Ward Name}$). `WARD` and `STAFF` must be modeled as independent strong entities connected through `GRIEVANCE`.
4. **Derived Temporal Redundancy (`Year` vs. `Grievance Date`):**
   - `Year` (`2020`–`2025`) matches the year component of `Grievance Date` across all 100,000 rows with `0` mismatches.
   - `Year` is strictly derived ($\text{Grievance Date} \rightarrow \text{Year}$), creating a transitive/calculated redundancy if stored independently without constraint.
5. **Sparse Missing Values (`NULL`s):**
   - `Grievance Status`: `8` nulls (`0.008%`)
   - `Staff Remarks`: `6` nulls (`0.006%`)
   - `Staff Name`: `6` nulls (`0.006%`)

---

### 1.3 ER Modeling & Design Decisions

| Design Question | Decision | DBMS Justification |
|---|---|---|
| **Strong vs. Weak Entities** | `CATEGORY`, `WARD`, `STAFF`, `GRIEVANCE_STATUS`, `SOURCE_FILE`, and `GRIEVANCE` are **strong entities**.<br>`SUB_CATEGORY` is modeled as a **weak entity** owned by `CATEGORY`. | Because `Encroachment`, `Potholes`, and `Others` exist under multiple categories, a sub-category has no global uniqueness on its own name; it is uniquely identified only within its owner `CATEGORY` via the partial key `sub_category_name` + owner key `category_id` (composite identifying key `(category_id, sub_category_name)`, optionally paired with a surrogate `sub_category_id` in relational SQL). |
| **Why extract `CATEGORY`, `WARD`, `STAFF`, `GRIEVANCE_STATUS`, and `SOURCE_FILE` as entities?** | Promote repeating domain concepts out of the flat `GRIEVANCE` table into normalized entities. | Eliminates update/insertion/deletion anomalies and massive string duplication across 100,000 rows (e.g., repeating `"Ward-level grievances filed in 2025.csv"` or 198 ward names), enforces referential domain integrity, and prepares 3NF/BCNF decomposition in Phase 3. |
| **Handling `Year` vs. `Grievance Date`** | Store `grievance_date` as a mandatory attribute on `GRIEVANCE` and model `/year` as a **derived attribute** (`YEAR(grievance_date)`). | Prevents update anomalies where `Year` could drift out of sync with `Grievance Date`. (In Phase 4 SQL, this can be computed in views/queries or enforced as a MySQL `GENERATED` column.) |
| **Handling Null `Staff Name` (6 rows)** | Model the `ASSIGNED_TO` relationship (`STAFF` — `GRIEVANCE`) with **partial participation (`0..1`)** on `GRIEVANCE` (`staff_id` nullable). | Preserves exact source fidelity for unassigned grievances without inventing a synthetic `"Unassigned"` staff person that would distort `COUNT` / workload aggregates per staff member. |
| **Handling Null `Grievance Status` (8 rows)** | Model `HAS_STATUS` (`GRIEVANCE_STATUS` — `GRIEVANCE`) with **partial participation (`0..1`)** on `GRIEVANCE` (`status_id` nullable). | Keeps the 8 canonical status values clean in `GRIEVANCE_STATUS` while preserving the 8 missing status records as `NULL` (rather than fabricating a 9th status label). |
| **Handling Null `Staff Remarks` (6 rows)** | Model `staff_remarks` as an **optional (nullable) simple attribute** on `GRIEVANCE`. | Remarks are specific to an individual grievance resolution event (`1:1` with the grievance itself) and do not constitute an independent entity. |
| **Staff Name Homonym Assumption** | `STAFF` uses a surrogate primary key (`staff_id`) alongside `staff_name` (`UNIQUE` on `(staff_name)` under Phase 2 baseline). | The CSV provides `Staff Name` without an employee badge ID, so each distinct `Staff Name` string maps to one `STAFF` entity instance; surrogate `staff_id` isolates FKs from future name formatting updates. |

---

## 2. ER Diagram Specification

### 2.1 Entities & Attributes

1. **`CATEGORY`** *(Strong Entity — 31 instances)*
   - `category_id` (**PK**, Surrogate Key)
   - `category_name` (**Candidate Key / Unique**, Simple, Mandatory)

2. **`SUB_CATEGORY`** *(Weak Entity — 176+ distinct category-scoped instances; owner: `CATEGORY`)*
   - `sub_category_id` (**Surrogate PK** for relational ergonomics)
   - `category_id` (**PK part / FK → `CATEGORY`**, Mandatory)
   - `sub_category_name` (**Partial Key / Discriminator**, Simple, Mandatory; unique within `category_id`, i.e., `(category_id, sub_category_name)` is the natural identifying key)

3. **`WARD`** *(Strong Entity — 198 instances)*
   - `ward_id` (**PK**, Surrogate Key)
   - `ward_name` (**Candidate Key / Unique**, Simple, Mandatory)

4. **`STAFF`** *(Strong Entity — 1,206 instances)*
   - `staff_id` (**PK**, Surrogate Key)
   - `staff_name` (**Candidate Key / Unique**, Simple, Mandatory)

5. **`GRIEVANCE_STATUS`** *(Strong Entity — 8 instances)*
   - `status_id` (**PK**, Surrogate Key)
   - `status_name` (**Candidate Key / Unique**, Simple, Mandatory)

6. **`SOURCE_FILE`** *(Strong Entity — 6 instances)*
   - `source_file_id` (**PK**, Surrogate Key)
   - `file_name` (**Candidate Key / Unique**, Simple, Mandatory)
   - `dataset_year` (Simple, Optional/Mandatory — represents the batch year of the source CSV, e.g., 2020–2025)

7. **`GRIEVANCE`** *(Strong Entity — 100,000 instances)*
   - `complaint_id` (**PK**, Natural Primary Key — 100,000 unique values)
   - `source_file_id` (**FK → `SOURCE_FILE`**, Part 1 of **Alternate Composite Candidate Key** `(source_file_id, source_row_id)`, Mandatory)
   - `source_row_id` (Part 2 of **Alternate Composite Candidate Key** `(source_file_id, source_row_id)`, Simple, Mandatory)
   - `sub_category_id` (**FK → `SUB_CATEGORY`**, Mandatory) *(determines both sub-category and its parent category)*
   - `ward_id` (**FK → `WARD`**, Mandatory)
   - `staff_id` (**FK → `STAFF`**, Optional / Nullable — 6 nulls)
   - `status_id` (**FK → `GRIEVANCE_STATUS`**, Optional / Nullable — 8 nulls)
   - `grievance_date` (Simple temporal attribute — or **Composite** `{year, month, day}`, Mandatory)
   - `/year` (**Derived Attribute** = `YEAR(grievance_date)`, not stored redundantly)
   - `staff_remarks` (Simple, Optional / Nullable — 6 nulls)

> **Note on `Category` on `GRIEVANCE`:** Because `GRIEVANCE` references `SUB_CATEGORY` (which is identified by `CATEGORY`), storing `category_id` directly on `GRIEVANCE` would introduce a transitive dependency ($\text{complaint\_id} \rightarrow \text{sub\_category\_id} \rightarrow \text{category\_id}$). Omitting `category_id` from `GRIEVANCE` keeps the model cleanly normalized through `SUB_CATEGORY`.

---

### 2.2 Relationships, Cardinalities & Participation Constraints

| Relationship Name | Participating Entities | Cardinality | Participation Constraints | Modeling Notes |
|---|---|---|---|---|
| **`CONTAINS`** *(Identifying)* | `CATEGORY` — `SUB_CATEGORY` | **1 : N** | `CATEGORY`: Partial (`0..N` schema; `1..N` observed)<br>`SUB_CATEGORY`: **Total** (`1..1`, weak entity cannot exist without owner `CATEGORY`) | Identifying relationship for weak entity `SUB_CATEGORY`; resolves `Encroachment`, `Potholes`, and `Others` collisions. |
| **`CLASSIFIED_AS`** | `SUB_CATEGORY` — `GRIEVANCE` | **1 : N** | `SUB_CATEGORY`: Partial (`0..N` schema; `1..N` observed)<br>`GRIEVANCE`: **Total** (`1..1`) | Every grievance must belong to exactly one category-scoped sub-category. |
| **`LOCATED_IN`** | `WARD` — `GRIEVANCE` | **1 : N** | `WARD`: Partial (`0..N` schema; `1..N` observed)<br>`GRIEVANCE`: **Total** (`1..1`) | Every grievance is filed under one municipal ward. |
| **`ASSIGNED_TO`** | `STAFF` — `GRIEVANCE` | **1 : N** | `STAFF`: Partial (`0..N` schema; `1..N` observed)<br>`GRIEVANCE`: **Partial** (`0..1`) | Partial on `GRIEVANCE` to accurately accommodate the 6 rows where `Staff Name` is `NULL`. One staff member may handle grievances across multiple wards (`512` cross-ward staff). |
| **`HAS_STATUS`** | `GRIEVANCE_STATUS` — `GRIEVANCE` | **1 : N** | `GRIEVANCE_STATUS`: Partial (`0..N` schema; `1..N` observed)<br>`GRIEVANCE`: **Partial** (`0..1`) | Partial on `GRIEVANCE` to accurately accommodate the 8 rows where `Grievance Status` is `NULL`. |
| **`INGESTED_FROM`** | `SOURCE_FILE` — `GRIEVANCE` | **1 : N** | `SOURCE_FILE`: Partial (`0..N` schema; `1..N` observed)<br>`GRIEVANCE`: **Total** (`1..1`) | Preserves lineage back to the 6 yearly CSV files and supports the alternate candidate key `(source_file_id, source_row_id)`. |

*(Note: While `STAFF` and `WARD` interact operationally—512 staff members handle grievances in multiple wards—there is no direct `WORKS_IN` relationship table in the source dataset outside of recorded grievance assignments; that `M:N` relationship is derivable via `GRIEVANCE`.)*

---

## 3. Visual ER Diagram Representations

### 3.1 Mermaid ER Diagram (`erDiagram`)

```mermaid
erDiagram
    CATEGORY {
        int category_id PK "Surrogate primary key"
        varchar category_name UK "31 unique categories"
    }

    SUB_CATEGORY {
        int sub_category_id PK "Surrogate primary key"
        int category_id FK "Owner key + composite UK with sub_category_name"
        varchar sub_category_name "Partial key (discriminator)"
    }

    WARD {
        int ward_id PK "Surrogate primary key"
        varchar ward_name UK "198 unique municipal wards"
    }

    STAFF {
        int staff_id PK "Surrogate primary key"
        varchar staff_name UK "1206 unique staff names"
    }

    GRIEVANCE_STATUS {
        int status_id PK "Surrogate primary key"
        varchar status_name UK "8 canonical status values"
    }

    SOURCE_FILE {
        int source_file_id PK "Surrogate primary key"
        varchar file_name UK "6 yearly CSV files"
        smallint dataset_year "Batch year (2020-2025)"
    }

    GRIEVANCE {
        varchar complaint_id PK "Natural PK (100k unique)"
        int source_file_id FK "Alternate CK part 1"
        int source_row_id "Alternate CK part 2 (UK with source_file_id)"
        int sub_category_id FK "Mandatory"
        int ward_id FK "Mandatory"
        int staff_id FK "Nullable (6 nulls)"
        int status_id FK "Nullable (8 nulls)"
        date grievance_date "Mandatory filing date"
        text staff_remarks "Nullable (6 nulls)"
    }

    CATEGORY ||--|{ SUB_CATEGORY : "CONTAINS (identifying, 1:N)"
    SUB_CATEGORY ||--o{ GRIEVANCE : "CLASSIFIED_AS (1:N)"
    WARD ||--o{ GRIEVANCE : "LOCATED_IN (1:N)"
    STAFF |o--o{ GRIEVANCE : "ASSIGNED_TO (0..1:N)"
    GRIEVANCE_STATUS |o--o{ GRIEVANCE : "HAS_STATUS (0..1:N)"
    SOURCE_FILE ||--o{ GRIEVANCE : "INGESTED_FROM (1:N)"
```

---

### 3.2 ASCII / Text ER Diagram (Chen-Style Cardinality & Participation Summary)

```text
+------------------+          1      CONTAINS      N   +========================+
|     CATEGORY     |---------(o)----<========>-----(1)-||     SUB_CATEGORY     ||
+------------------+           (identifying)           +========================+
| * category_id PK |                                   | * sub_category_id   PK |
|   category_name  |                                   | * category_id       FK |
+------------------+                                   | - sub_category_name PK*|
                                                       +========================+
                                                                   | (o) 1
                                                                   |
                                                             CLASSIFIED_AS
                                                                   |
+------------------+          1     LOCATED_IN     N               | (1) N
|       WARD       |---------(o)------------------(1)----+         |
+------------------+                                     |         v
| * ward_id     PK |                                 +--------------------------+
|   ward_name   UK |                                 |        GRIEVANCE         |
+------------------+                                 +--------------------------+
                                                     | * complaint_id        PK |
+------------------+          1    ASSIGNED_TO     N | + source_file_id    FK/CK|
|      STAFF       |---------(o)------------------(o)| + source_row_id       CK |
+------------------+                                 | + sub_category_id     FK |
| * staff_id    PK |                                 | + ward_id             FK |
|   staff_name  UK |                                 |   staff_id (NULL)     FK |
+------------------+                                 |   status_id (NULL)    FK |
                                                     |   grievance_date         |
+------------------+          1     HAS_STATUS     N |   /year (derived)        |
| GRIEVANCE_STATUS |---------(o)------------------(o)|   staff_remarks (NULL)   |
+------------------+                                 +--------------------------+
| * status_id   PK |                                   ^ (1) N     ^ (1) N
|   status_name UK |                                   |           |
+------------------+                                   |           |
                                                INGESTED_FROM      |
                                                       | (o) 1     |
                                              +------------------+ |
                                              |   SOURCE_FILE    | |
                                              +------------------+ |
                                              | * source_file_id | |
                                              |   file_name   UK | |
                                              |   dataset_year   | |
                                              +------------------+

Legend:
  [Strong Entity]   [[Weak Entity]]   (1) = Total participation   (o) = Partial participation
  PK* = Partial key (discriminator)   CK = Alternate candidate key  /attr = Derived attribute
```

---

## 4. Readiness for Phase 3 (Functional Dependencies & Normalization)

This ER model directly establishes the relational decomposition targets for Phase 3:
- Identifies **candidate keys** `{Complaint ID}` and `{Source File, Source Row ID}` on the unnormalized flat relation.
- Isolates the non-FD $\text{Sub Category} \not\rightarrow \text{Category}$ vs. the true FD $(\text{Category}, \text{Sub Category}) \rightarrow \text{sub\_category\_id} \rightarrow \text{Category}$.
- Isolates the non-FD $\text{Staff Name} \not\rightarrow \text{Ward Name}$ (`512` multi-ward staff members).
- Eliminates transitive/calculated dependency $\text{Grievance Date} \rightarrow \text{Year}$ by modeling `Year` as a derived attribute.
