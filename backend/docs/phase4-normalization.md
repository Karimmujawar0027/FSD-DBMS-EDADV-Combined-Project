# Phase 4 — Step-by-Step Normalization (1NF → 2NF → 3NF → BCNF)

**Course:** SC2110 — Database Management Systems  
**Project:** CivicCare (`FSD-DBMS-EDADV-Combined-Project`)  
**Source Relation:** $R$ (`Merged_Dataset_2020-2025_100k.csv`, 100,000 rows × 11 columns)  
**Scope Note:** This phase derives the normalized relational schema through 1NF, 2NF, 3NF, and BCNF and verifies lossless join and dependency preservation. MySQL DDL (`schema.sql`) and data loading (`data.sql`) remain deferred to Phases 5 and 6.

---

## 0. Starting Universal Relation & Minimal FD Baseline

From Phase 3, the flat 11-column relation is:

$$R(\text{Complaint ID},\ \text{Category},\ \text{Sub Category},\ \text{Grievance Date},\ \text{Ward Name},\ \text{Grievance Status},\ \text{Staff Remarks},\ \text{Staff Name},\ \text{Year},\ \text{Source File},\ \text{Source Row ID})$$

Verified Candidate Keys and Minimal Functional Dependencies ($\mathcal{F}$):
- **Candidate Keys:** $CK_1 = \{\text{Complaint ID}\}$ and $CK_2 = \{\text{Source File}, \text{Source Row ID}\}$
- $F_1$: $\text{Complaint ID} \rightarrow \{\text{Category}, \text{Sub Category}, \text{Grievance Date}, \text{Ward Name}, \text{Grievance Status}, \text{Staff Remarks}, \text{Staff Name}, \text{Year}, \text{Source File}, \text{Source Row ID}\}$
- $F_2$: $\{\text{Source File}, \text{Source Row ID}\} \rightarrow \{\text{Complaint ID}, \text{Category}, \text{Sub Category}, \text{Grievance Date}, \text{Ward Name}, \text{Grievance Status}, \text{Staff Remarks}, \text{Staff Name}, \text{Year}\}$
- $F_3$: $\text{Grievance Date} \rightarrow \text{Year}$ (`0` mismatches across all 100,000 rows)
- **Verified Non-FDs:** $\text{Sub Category} \not\rightarrow \text{Category}$ (`Encroachment`, `Potholes`, `Others` span multiple categories across `180` `(Category, Sub Category)` pairs / `176` distinct labels), and $\text{Staff Name} \not\rightarrow \text{Ward Name}$ (`512 / 1,206` staff appear across multiple wards).

---

## 1. First Normal Form (1NF)

### 1.1 1NF Criteria
A relation is in **1NF** if:
1. Every attribute holds **atomic (single, indivisible)** values—no arrays, lists, or repeating column groups.
2. Every tuple is uniquely identifiable via a defined key, and row/column ordering carries no semantic meaning.

### 1.2 Evaluation & Adjustments on Raw CSV $R$
- **Already Atomic:** All 11 columns contain single scalar values per row (`1` `Complaint ID`, `1` `Category`, `1` `Sub Category`, `1` `Ward Name`, etc.). There are no multi-valued comma-separated cells and no repeating columns (e.g., `Ward_1`, `Ward_2`).
- **Source Lineage Already Split:** `Source File` and `Source Row ID` are already separate atomic columns rather than a combined composite string like `"Dataset 2020.csv:42"`.
- **1NF Standardization Steps Taken:**
  1. **Explicit Key Designation:** Assign `complaint_id` as the Primary Key (and enforce `(source_file, source_row_id)` as an Alternate Unique Key) so the table is formally a set of unique tuples rather than an unkeyed CSV dump.
  2. **Explicit SQL `NULL` Typing:** Standardize the `8` missing `Grievance Status` entries, `6` missing `Staff Name` entries, and `6` missing `Staff Remarks` entries to formal SQL `NULL` values (not empty strings or sentinel placeholders).
  3. **Atomic Temporal Representation:** Type `grievance_date` as an atomic `DATE` value; flag `year` as an atomic `SMALLINT` column slated for transitive-dependency removal in 3NF.

### 1.3 Resulting 1NF Schema
- $R_{\text{1NF}}(\underline{\text{complaint\_id}},\ \text{category},\ \text{sub\_category},\ \text{grievance\_date},\ \text{ward\_name},\ \text{grievance\_status},\ \text{staff\_remarks},\ \text{staff\_name},\ \text{year},\ \text{source\_file},\ \text{source\_row\_id})$

---

## 2. Second Normal Form (2NF)

### 2.1 2NF Criteria
A relation is in **2NF** if it is in **1NF** and **no non-prime attribute is partially functionally dependent on any candidate key** (i.e., no non-prime attribute depends on a proper subset of a composite candidate key).

### 2.2 Partial Dependency Analysis on $R_{\text{1NF}}$
1. **Check against $CK_1 = \{\text{complaint\_id}\}$:**
   - $\{\text{complaint\_id}\}$ is a **single-attribute key**; its only proper subset is $\emptyset$. Therefore, **no partial dependencies** can exist on $CK_1$.
2. **Check against $CK_2 = \{\text{source\_file}, \text{source\_row\_id}\}$:**
   - Neither `source_file` alone nor `source_row_id` alone determines `complaint_id`, `category`, `sub_category`, `grievance_date`, `ward_name`, `grievance_status`, `staff_remarks`, or `staff_name`.
   - **Batch-Year Edge Case (`source_file` → batch metadata):** In the 6 yearly source CSVs (`Dataset 2020.csv`–`Dataset 2024.csv`, `Ward-level grievances filed in 2025.csv`), if `source_file` is treated as determining batch metadata such as `dataset_year` (or file ingestion properties), that attribute would depend only on `{source_file}` $\subsetneq \{\text{source\_file}, \text{source\_row\_id}\}$—a **partial dependency** on $CK_2$.
   - Decomposing `SOURCE_FILE` out of $R_{\text{1NF}}$ eliminates any batch-level partial dependency on `source_file` and removes string repetition of filenames across 100,000 rows.

### 2.3 Resulting 2NF Relations
- **`SOURCE_FILE`** `(` **`source_file_id`** `PK, file_name UK, dataset_year)` *(6 rows)*
- **`GRIEVANCE_2NF`** `(` **`complaint_id`** `PK, source_file_id FK, source_row_id, category, sub_category, grievance_date, ward_name, grievance_status, staff_remarks, staff_name, year)` with `UNIQUE(source_file_id, source_row_id)` *(100,000 rows)*

*(Note: Under the strict minimal FD cover $\{F_1, F_2, F_3\}$ without `source_file -> dataset_year`, $R_{\text{1NF}}$ already satisfies formal 2NF, and extracting `SOURCE_FILE` cleanly isolates ingestion-batch attributes ahead of 3NF.)*

---

## 3. Third Normal Form (3NF) & BCNF Verification

### 3.1 3NF Criteria
A relation is in **3NF** if it is in **2NF** and **no non-prime attribute is transitively dependent on any candidate key**—formally, for every non-trivial FD $X \rightarrow A$, either $X$ is a superkey or $A$ is prime.

### 3.2 Transitive Dependencies & Normalization Steps

1. **Eliminating the Verified Temporal Transitive Dependency ($F_3$):**
   - In `GRIEVANCE_2NF`, we have:
     $$\text{complaint\_id} \rightarrow \text{grievance\_date} \quad \text{and} \quad \text{grievance\_date} \rightarrow \text{year}$$
     where `grievance_date` is **not a superkey** and `year` is **non-prime**.
   - Storing `year` as an independent column violates 3NF and risks update anomalies if `grievance_date` changes without updating `year`.
   - **Resolution:** Remove stored `year` from `GRIEVANCE` and compute `YEAR(grievance_date)` as a **derived expression** (in views/queries or via a deterministic generated column). *(Equivalently, in pure formal 3NF decomposition without computed functions, `DATE_YEAR(grievance_date PK, year)` isolates `grievance_date -> year`; since `YEAR()` is deterministic with 0 mismatches, deriving it avoids an unnecessary 2-column date lookup table.)*

2. **Eliminating Taxonomy & Reference-Entity Redundancies (Surrogate-Keyed 3NF Relations):**
   - Repeated descriptive domain labels (`31` categories, `180` category–sub-category pairs, `198` wards, `1,206` staff names, `8` statuses) must be extracted into normalized lookup entities so each concept is stored once (preventing insertion, update, and deletion anomalies) and so adding entity attributes (e.g., ward zone, department, or status metadata) cannot create transitive dependencies inside `GRIEVANCE`.
   - **Critical Sub-Category Scoping (`180` pairs across `176` distinct labels):**
     - Because `Encroachment`, `Potholes`, and `Others` appear under more than one `Category`, `Sub Category` cannot be keyed by name alone.
     - Therefore, `SUB_CATEGORY` is decomposed under `CATEGORY` with `UNIQUE(category_id, sub_category_name)` (180 rows), and `GRIEVANCE` stores **only `sub_category_id`**—**not** `category_id`.
     - **Why omit `category_id` from `GRIEVANCE`?** Storing both `sub_category_id` and `category_id` on `GRIEVANCE` would introduce the transitive dependency:
       $$\text{complaint\_id} \rightarrow \text{sub\_category\_id} \rightarrow \text{category\_id}$$
       which would immediately violate 3NF!

### 3.3 Final 3NF Relational Schema (7 Relations)

1. **`CATEGORY`** `(` **`category_id`** `PK, category_name UK)` — *31 rows*
2. **`SUB_CATEGORY`** `(` **`sub_category_id`** `PK, category_id FK → CATEGORY, sub_category_name)` with `UNIQUE(category_id, sub_category_name)` — *180 rows*
3. **`WARD`** `(` **`ward_id`** `PK, ward_name UK)` — *198 rows*
4. **`STAFF`** `(` **`staff_id`** `PK, staff_name UK)` — *1,206 rows*
5. **`GRIEVANCE_STATUS`** `(` **`status_id`** `PK, status_name UK)` — *8 rows*
6. **`SOURCE_FILE`** `(` **`source_file_id`** `PK, file_name UK, dataset_year)` — *6 rows*
7. **`GRIEVANCE`** `(` **`complaint_id`** `PK, source_file_id FK → SOURCE_FILE, source_row_id, sub_category_id FK → SUB_CATEGORY, ward_id FK → WARD, staff_id FK → STAFF [NULL], status_id FK → GRIEVANCE_STATUS [NULL], grievance_date, staff_remarks [NULL])` with `UNIQUE(source_file_id, source_row_id)` — *100,000 rows*

---

### 3.4 BCNF (Boyce-Codd Normal Form) Verification

A relation $R_i$ is in **BCNF** iff for **every** non-trivial FD $X \rightarrow Y$ holding in $R_i$, **$X$ is a superkey of $R_i$**.

| Relation | Candidate Keys | Non-Trivial FDs in Relation | Are All LHS Superkeys? | BCNF Status |
|---|---|---|---|---|
| **`CATEGORY`** | `{category_id}`, `{category_name}` | `category_id -> category_name`, `category_name -> category_id` | Yes | **BCNF** |
| **`SUB_CATEGORY`** | `{sub_category_id}`, `{category_id, sub_category_name}` | `sub_category_id -> {category_id, sub_category_name}`, `{category_id, sub_category_name} -> sub_category_id` | Yes *(see subtle check below)* | **BCNF** |
| **`WARD`** | `{ward_id}`, `{ward_name}` | `ward_id -> ward_name`, `ward_name -> ward_id` | Yes | **BCNF** |
| **`STAFF`** | `{staff_id}`, `{staff_name}` | `staff_id -> staff_name`, `staff_name -> staff_id` | Yes | **BCNF** |
| **`GRIEVANCE_STATUS`** | `{status_id}`, `{status_name}` | `status_id -> status_name`, `status_name -> status_id` | Yes | **BCNF** |
| **`SOURCE_FILE`** | `{source_file_id}`, `{file_name}` *(and `{dataset_year}` if 1 file/year)* | `source_file_id -> {file_name, dataset_year}`, `file_name -> {source_file_id, dataset_year}` | Yes | **BCNF** |
| **`GRIEVANCE`** | `{complaint_id}`, `{source_file_id, source_row_id}` | `complaint_id -> all`, `{source_file_id, source_row_id} -> all` | Yes (`year` removed) | **BCNF** |

#### Subtle Case Analysis: `SUB_CATEGORY` vs. `(Category, Sub Category)`
- In `SUB_CATEGORY(sub_category_id, category_id, sub_category_name)`:
  - Neither `sub_category_name -> category_id` (disproved by `Encroachment`, `Potholes`, `Others`) nor `category_id -> sub_category_name` (`31` categories $\rightarrow$ `180` pairs) holds.
  - Thus, no single proper attribute inside `{category_id, sub_category_name}` is a determinant on its own. Every non-trivial FD has either `{sub_category_id}` or `{category_id, sub_category_name}` on its LHS—and **both are candidate keys (superkeys)**.
  - Even if `sub_category_id` were omitted and `(category_id, sub_category_name)` were used directly as a composite PK, the relation would **still** satisfy BCNF (and 3NF), because `sub_category_name` alone never determines `category_id`.

**Conclusion:** Every single relation in the decomposed 7-table schema is in **both 3NF and BCNF**.

---

## 4. Lossless Join & Dependency Preservation Verification

### 4.1 Lossless Join Verification (No Spurious Tuples)
By **Heath's Theorem**, decomposing $R$ into $R_1$ and $R_2$ is lossless iff $(R_1 \cap R_2) \rightarrow R_1$ or $(R_1 \cap R_2) \rightarrow R_2$. Walking the join chain back to $R$:

1. `GRIEVANCE` $\bowtie$ `SOURCE_FILE` on `source_file_id` → `source_file_id` is a key (PK) of `SOURCE_FILE` (**lossless**).
2. $\dots \bowtie$ `WARD` on `ward_id` → `ward_id` is PK of `WARD` (**lossless**).
3. $\dots \bowtie$ `SUB_CATEGORY` on `sub_category_id` → `sub_category_id` is PK of `SUB_CATEGORY` (**lossless**).
4. $\dots \bowtie$ `CATEGORY` on `category_id` → `category_id` is PK of `CATEGORY` (**lossless**).
5. $\dots \text{ LEFT JOIN } \text{STAFF}$ on `staff_id` → `staff_id` is PK of `STAFF` (`LEFT JOIN` preserves the `6` `NULL` rows without dropping records or producing spurious rows) (**lossless**).
6. $\dots \text{ LEFT JOIN } \text{GRIEVANCE\_STATUS}$ on `status_id` → `status_id` is PK of `GRIEVANCE_STATUS` (`LEFT JOIN` preserves the `8` `NULL` status rows) (**lossless**).
7. `YEAR(grievance_date) AS year` recovers `Year` identically for all 100,000 rows (`0` mismatches).

Because every join attribute is a **primary key** on the parent lookup table (`1:N` functional relationship), joining all 7 tables reconstructs the exact `100,000` source rows with **0 spurious tuples** and **0 lost rows**.

### 4.2 Dependency Preservation Verification (No Lost FDs)
Let $\mathcal{F}'$ be the union of FDs enforced locally inside each decomposed table:
- **$F_1$ (`Complaint ID -> ...`):** Enforced locally inside `GRIEVANCE` via `PRIMARY KEY (complaint_id)` (with referenced lookups uniquely constrained by their respective PKs).
- **$F_2$ (`{Source File, Source Row ID} -> ...`):** Enforced locally via `UNIQUE (file_name)` in `SOURCE_FILE` + `UNIQUE (source_file_id, source_row_id)` in `GRIEVANCE`.
- **$F_3$ (`Grievance Date -> Year`):** Preserved structurally without cross-table checks because `Year` is derived deterministically from `grievance_date` (`YEAR(grievance_date)`).
- **Taxonomy uniqueness (`(Category, Sub Category)`):** Enforced locally inside `SUB_CATEGORY` via `UNIQUE (category_id, sub_category_name)`.

Hence, $\mathcal{F}'^+ = \mathcal{F}^+$: **all functional dependencies are preserved** locally via standard `PRIMARY KEY` and `UNIQUE` constraints without requiring expensive multi-table triggers.
