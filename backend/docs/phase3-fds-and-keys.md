# Phase 3 — Functional Dependencies, Candidate Keys & Anomaly Analysis

**Course:** SC2110 — Database Management Systems  
**Project:** CivicCare (`FSD-DBMS-EDADV-Combined-Project`)  
**Analyzed Relation:** Raw 11-column universal flat relation $R$ (`Merged_Dataset_2020-2025_100k.csv`, 100,000 rows)  
**Scope Note:** This phase analyzes functional dependencies, attribute closures, candidate keys, and anomalies on the unnormalized flat relation $R$. Full 1NF/2NF/3NF/BCNF decomposition is deferred to Phase 4, and MySQL DDL (`schema.sql`) to Phase 5.

---

## 1. Universal Relation Schema & Attribute Notation

Let the unnormalized 11-column relation $R$ be defined as:

$$R(C_{id},\ Cat,\ Sub,\ Dt,\ W,\ St,\ Rem,\ Stf,\ Yr,\ Src,\ Row)$$

| Symbol | Dataset Column Name | Observed Characteristics (100,000 rows) |
|---|---|---|
| $C_{id}$ | `Complaint ID` | 100,000 unique values, 0 nulls, 0 duplicates |
| $Cat$ | `Category` | 31 distinct values, 0 nulls |
| $Sub$ | `Sub Category` | 176 distinct labels, 0 nulls; `Encroachment`, `Potholes`, `Others` appear under multiple categories |
| $Dt$ | `Grievance Date` | 100,000 non-null dates spanning 2020–2025 |
| $W$ | `Ward Name` | 198 distinct wards, 0 nulls |
| $St$ | `Grievance Status` | 8 distinct values, **8 nulls** |
| $Rem$ | `Staff Remarks` | Free-text remarks, **6 nulls** |
| $Stf$ | `Staff Name` | 1,206 distinct staff names, **6 nulls**; 512 appear across multiple wards |
| $Yr$ | `Year` | 2020–2025 (6 distinct years), matches `YEAR(Grievance Date)` with **0 mismatches** |
| $Src$ | `Source File` | 6 CSV files (`Dataset 2020.csv`–`Dataset 2024.csv`, `Ward-level grievances filed in 2025.csv`) |
| $Row$ | `Source Row ID` | Row index within each source CSV; `(Source File, Source Row ID)` has 100,000 unique pairs |

---

## 2. Functional Dependencies (FDs) on $R$

### 2.1 Non-Trivial Functional Dependencies ($\mathcal{F}$)

1. **Primary Grievance Identifier FD ($F_1$ — Full FD on $\{C_{id}\}$):**
   $$C_{id} \rightarrow Cat,\ Sub,\ Dt,\ W,\ St,\ Rem,\ Stf,\ Yr,\ Src,\ Row$$
   Every `Complaint ID` is globally unique across all 100,000 rows, so knowing `Complaint ID` uniquely determines every other column of that row. *(Under standard database FD semantics where `NULL = NULL` per row, this holds even for the sparse nullable columns $St$, $Rem$, and $Stf$.)*

2. **Source Lineage Composite FD ($F_2$ — Full FD on $\{Src, Row\}$):**
   $$\{Src,\ Row\} \rightarrow C_{id},\ Cat,\ Sub,\ Dt,\ W,\ St,\ Rem,\ Stf,\ Yr$$
   Each `(Source File, Source Row ID)` pair is unique across all 100,000 rows (0 duplicate pairs), so the pair uniquely determines the complaint record and all its attributes.
   - Because neither $Src$ alone nor $Row$ alone determines any of $C_{id}, Cat, Sub, Dt, W, St, Rem, Stf$, all of those attributes are **fully functionally dependent** on $\{Src, Row\}$ (no partial dependency on $\{Src, Row\}$ for these core attributes).

3. **Derived Temporal / Transitive FD ($F_3$):**
   $$Dt \rightarrow Yr$$
   Across all 100,000 rows, `YEAR(Grievance Date)` equals `Year` with **0 mismatches**.
   - **Transitive Dependency Chain:**
     - $C_{id} \rightarrow Dt$ and $Dt \rightarrow Yr$, while $Dt \not\rightarrow C_{id}$ $\implies$ $Yr$ is **transitively dependent** on the candidate key $\{C_{id}\}$ via non-key attribute $Dt$.
     - $\{Src, Row\} \rightarrow Dt$ and $Dt \rightarrow Yr$, while $Dt \not\rightarrow \{Src, Row\}$ $\implies$ $Yr$ is **transitively dependent** on the candidate key $\{Src, Row\}$ via $Dt$.

4. **Superkey-Induced Partial Dependencies (Conceptual Illustration):**
   - With respect to the minimal candidate key $\{C_{id}\}$, there are **no partial dependencies** because $\{C_{id}\}$ is a single attribute (its only proper subset is $\emptyset$).
   - However, if an unnormalized design mistakenly used a bloated composite key such as $\{C_{id}, W\}$ or $\{C_{id}, Src\}$, then every non-key attribute (e.g., $Cat, Dt, Stf$) would be **partially dependent** on that superkey because $\{C_{id}\}$ alone already determines them.

5. **Composite Taxonomy Pair Note (`Category`, `Sub Category`):**
   - $\{Cat, Sub\} \rightarrow Cat$ holds only as a **trivial** dependency (Armstrong's Reflexivity).
   - What is significant for Phase 4 modeling is that `{Cat, Sub}` uniquely identifies a valid sub-category instance (`(Category, Sub Category)` maps cleanly to a single `Category`), whereas $Sub$ alone does **not**.

---

### 2.2 Notable Non-FDs & Dataset Counterexamples

| Non-FD | Why It Fails (Counterexample / Proof from Dataset) |
|---|---|
| **$Sub \not\rightarrow Cat$** | **3 `Sub Category` labels (`Encroachment`, `Potholes`, `Others`)** appear under more than one `Category`. Given `Sub Category = 'Potholes'` or `'Encroachment'`, `Category` is multi-valued and cannot be uniquely determined. |
| **$\{Sub, Yr\} \not\rightarrow Cat$** | Even narrowing by `Year` fails: there are **9 documented exceptions** in the dataset where the same `(Sub Category, Year)` pair still maps to different `Category` values. |
| **$Stf \not\rightarrow W$** | **512 of the 1,206** unique `Staff Name` values handle grievances across **multiple wards**, so `Staff Name` does not determine `Ward Name`. |
| **$Cat \not\rightarrow Sub$** | `31` unique `Category` values expand into `176` distinct `Sub Category` labels (`1:N` fan-out). |
| **$W \not\rightarrow Cat$, $W \not\rightarrow Stf$** | Each of the `198` wards logs complaints across multiple civic categories and multiple assigned staff members. |
| **$Src \not\rightarrow Row$, $Src \not\rightarrow C_{id}$** | Only `6` `Source File` values span `100,000` rows, so `Source File` maps to thousands of `Source Row ID` and `Complaint ID` values. |
| **$Row \not\rightarrow Src$, $Row \not\rightarrow C_{id}$** | Row indices (e.g., `1`, `2`, `3`, …) repeat across `Dataset 2020.csv` through `Dataset 2024.csv` and `Ward-level grievances filed in 2025.csv`. |
| **$Yr \not\rightarrow Dt$, $Yr \not\rightarrow Src$** | Each year contains thousands of distinct dates; additionally, `Year` is a coarse projection of `Grievance Date`, so `Year` cannot determine `Grievance Date`. |

---

## 3. Candidate Keys & Attribute Closure ($X^+$) Proofs

Using the verified minimal FD cover on $R$:

$$\mathcal{F} = \left\{ \begin{array}{l}
F_1:\ C_{id} \rightarrow \{Cat, Sub, Dt, W, St, Rem, Stf, Yr, Src, Row\} \\
F_2:\ \{Src, Row\} \rightarrow \{C_{id}, Cat, Sub, Dt, W, St, Rem, Stf, Yr\} \\
F_3:\ Dt \rightarrow \{Yr\}
\end{array} \right\}$$

### 3.1 Proof 1 — $\{C_{id}\}$ (`Complaint ID`) is a Candidate Key

1. **Completeness (Superkey Test via Attribute Closure):**
   - Initialize: $\{C_{id}\}^+ = \{C_{id}\}$
   - Apply $F_1$: $\{C_{id}\}^+ = \{C_{id}, Cat, Sub, Dt, W, St, Rem, Stf, Yr, Src, Row\} = R$
   - Because $\{C_{id}\}^+$ covers all 11 attributes of $R$, $\{C_{id}\}$ is a **superkey**.
2. **Minimality Test:**
   - The only proper subset of $\{C_{id}\}$ is $\emptyset$, and $\emptyset^+ = \emptyset \neq R$.
   - No attribute can be removed while keeping closure $= R$.
3. **Conclusion:** $\{C_{id}\}$ is a **Candidate Key**.

### 3.2 Proof 2 — $\{Src, Row\}$ (`(Source File, Source Row ID)`) is a Candidate Key

1. **Completeness (Superkey Test via Attribute Closure):**
   - Initialize: $\{Src, Row\}^+ = \{Src, Row\}$
   - Apply $F_2$: $\{Src, Row\}^+ = \{Src, Row, C_{id}, Cat, Sub, Dt, W, St, Rem, Stf, Yr\} = R$ *(and applying $F_1$ or $F_3$ adds no new attributes outside $R$)*
   - Because $\{Src, Row\}^+ = R$, $\{Src, Row\}$ is a **superkey**.
2. **Minimality Test (Check All Proper Subsets):**
   - Subset $\{Src\}$: no non-trivial FD has LHS $\subseteq \{Src\}$, so $\{Src\}^+ = \{Src\} \neq R$ (counterexample: `Dataset 2020.csv` has many distinct rows).
   - Subset $\{Row\}$: no non-trivial FD has LHS $\subseteq \{Row\}$, so $\{Row\}^+ = \{Row\} \neq R$ (counterexample: `Source Row ID = 1` appears in multiple source files).
   - Neither proper subset has closure $= R$.
3. **Conclusion:** $\{Src, Row\}$ is a **Candidate Key**.

### 3.3 Exhaustiveness Check (Why No Other Candidate Key Exists)

- Any attribute set $X \subseteq R$ that contains neither $C_{id}$ nor $\{Src, Row\}$ cannot trigger $F_1$ or $F_2$. The only remaining FD is $F_3$ ($Dt \rightarrow Yr$), so $X^+$ can at most add $Yr$ to $X$ and can never reach $C_{id}$, $Row$, or $Rem$. Practically, multiple distinct complaints can share the exact same `(Category, Sub Category, Ward Name, Grievance Date, Staff Name, Grievance Status)`.
- Any strict superset of $\{C_{id}\}$ (e.g., $\{C_{id}, W\}$) or $\{Src, Row\}$ (e.g., $\{Src, Row, Dt\}$) is a **superkey** but fails minimality.
- Therefore, the exact set of candidate keys of $R$ is:
  $$\text{CK}(R) = \big\{ \{C_{id}\},\ \{Src, Row\} \big\}$$

### 3.4 Primary Key vs. Alternate Key Selection

- **Selected Primary Key (`PK`):** **`Complaint ID` ($C_{id}$)**
  - Single-column, compact, immutable domain identifier with 0 nulls and 0 duplicates.
  - Yields cleaner, narrower B-Tree indexes and avoids 2-column composite foreign keys in downstream tables or API routes.
- **Selected Alternate / Unique Key (`AK` / `UK`):** **`(Source File, Source Row ID)` ($\{Src, Row\}$)**
  - Enforced as a composite `UNIQUE` constraint to guarantee idempotent ETL/CSV imports and preserve deterministic lineage back to the 6 original source files (`Dataset 2020.csv`–`2024.csv`, `Ward-level grievances filed in 2025.csv`).

---

## 4. Update, Insertion, and Deletion Anomalies on Flat Relation $R$

Storing all 11 columns in a single unnormalized table causes all three classic modification anomalies:

### 4.1 Insertion Anomaly
- **Scenario 1 (Taxonomy / Reference Data):** Suppose the municipality introduces a new sub-category under `Category = 'Solid Waste Management'` (or registers a 199th `Ward Name` or a newly onboarded `Staff Name`) before any citizen files a complaint for it. It **cannot** be inserted into $R$ because `Complaint ID` (PK) and `(Source File, Source Row ID)` (AK) cannot be `NULL`.
- **Scenario 2 (Batch Registration):** A new yearly file `Dataset 2026.csv` cannot be recorded in $R$ until at least one complaint row exists inside it.

### 4.2 Update Anomaly
- **Scenario 1 (Bulk Redundant String Updates):** Suppose a ward name among the `198` wards is renamed or standardized (e.g., correcting `"Ward 14 - Central"` to `"Ward 14 — Central"`), or one of the `1,206` staff names has a spelling fix (`"R. Patil"` → `"Rajesh Patil"`). Because that string is duplicated across hundreds or thousands of rows in $R$, updating only some rows leaves contradictory ward/staff names in the table.
- **Scenario 2 (Category / Sub-Category Label Drift):** Fixing a typo in one of the `31` `Category` strings or `176` `Sub Category` labels requires rewriting thousands of complaint rows.
- **Scenario 3 (Derived Attribute Inconsistency):** Updating `Grievance Date` on a complaint from `2024-12-31` to `2025-01-02` without simultaneously updating `Year` (`2024` → `2025`) breaks the verified invariant `Year = YEAR(Grievance Date)` (currently 0 mismatches).

### 4.3 Deletion Anomaly
- **Scenario 1 (Loss of Master Entities):** If the sole complaint row (or last remaining rows) assigned to a specialized `Staff Name`, a low-volume `Ward Name`, or an uncommon `(Category, Sub Category)` pair is deleted (for instance, purging test/duplicate records from `Dataset 2020.csv`), the database permanently loses all record that that staff member, ward, or sub-category ever existed.
- **Scenario 2 (Loss of Status / Batch Metadata):** Deleting all complaints from `Ward-level grievances filed in 2025.csv` or the only complaint currently in a given `Grievance Status` erases that source file or status value from the system entirely.

---

## 5. Handoff to Phase 4 (Normalization)

Phase 3 establishes the exact mathematical inputs required for Phase 4 decomposition:
- **Candidate keys:** $\{C_{id}\}$ and $\{Src, Row\}$
- **Verified transitive dependency to eliminate in 3NF:** $C_{id} \rightarrow Dt \rightarrow Yr$
- **Non-FDs guarding against broken decompositions:** $Sub \not\rightarrow Cat$, $\{Sub, Yr\} \not\rightarrow Cat$, and $Stf \not\rightarrow W$
- **Anomalies proving why $R$ must be decomposed** into normalized entities matching the Phase 2 ER model.
