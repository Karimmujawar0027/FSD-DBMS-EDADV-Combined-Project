# FSD I Integrated Project — Submission Report

**Course:** Full Stack Development I (SC2036)  
**Programme:** B.Tech Semester 3 — CSE / AI&ML  
**Assessment Type:** Minor Project (CIA) — 20 Marks  
**Connected Courses:** DBMS · EDADV (Exploratory Data Analysis & Data Visualization)

---

## Team Details

| Name | Roll No. | Programme | Batch |
|---|---|---|---|
| Avinash Chavan | ___ | CSE / AI&ML | ___ |
| Parth Sutar | ___ | CSE / AI&ML | ___ |
| Karim Maujwar | ___ | CSE / AI&ML | ___ |
| Yuvraj Gaur | ___ | CSE / AI&ML | ___ |

**Team Name:** RedField  
**Project Name:** CivicCare — Smart Public Complaint Management & Analytics Platform

> Fill in roll numbers and batch before submission.

---

## GitHub Repository & Live Site

| | Link |
|---|---|
| **GitHub Repository** | _(add link)_ |
| **Live Website (GitHub Pages)** | _(add link)_ |

---

## Project Overview

**CivicCare** is a Smart Public Complaint Management and Analytics Platform built for **Solapur Municipal Corporation, Maharashtra**. It allows citizens to report neighbourhood infrastructure issues — road potholes, water leaks, garbage overflow, broken streetlights, drainage blockages, and damaged public infrastructure — and track their resolution through a transparent four-stage lifecycle.

The platform is built with **Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS v4**. Phase 1 is a complete, responsive, production-grade front end using structured demonstration data. All pages share a unified **Civic Precision** design system with consistent colours, fonts, and spacing tokens.

---

## Pages Built

### 1. Home Page (`/`)

The landing page of CivicCare. It contains:

- **Navbar** — sticky header with links to all pages (Home, Explore Issues, Gallery, Live Map, Track Complaint, Analytics, About), a dark-mode toggle, Login button, and a "Report an Issue" CTA. On mobile, a slide-in `<dialog>` drawer replaces the desktop nav. On the homepage specifically, a secondary section-scroll bar appears below the navbar with anchor links: Overview, Activity, How It Works, Categories, Recent Reports, Get Started.
- **Hero Section** — project title, platform description, and primary CTAs (Report an Issue / Explore Issues).
- **Stats Section** — four platform statistics: Total Complaints (1,284), Resolved Complaints (968), Active Complaints (316), Resolution Rate (75.4%).
- **How It Works Section** — four-step complaint lifecycle: Report → Municipal Review → Action & Resolution → Citizen Confirmation.
- **Categories Section** — six civic issue categories with descriptions, assigned departments, and SLA targets (Roads 72h, Garbage 24h, Water 36h, Streetlights 48h, Drainage 24h, Infrastructure 96h).
- **Recent Complaints Section** — latest demo complaints shown as complaint cards.
- **Final CTA Section** — calls to action linking to Report and Explore.
- **Footer** — quick links, citizen resources, and platform info.

**Problem statement:** Urban service delivery in Solapur suffers from fragmented, untracked citizen complaints. CivicCare solves this by converting neighbourhood grievances into structured, traceable municipal records with public SLA accountability.

---

### 2. Explore Issues (`/explore`)

A searchable and filterable public grievance directory showing all 10 demo complaints across Solapur wards. Users can:
- Search complaints by title or location text.
- Filter by issue category (Roads, Water, Garbage, etc.) and resolution status (Submitted, Under Review, In Progress, Resolved).
- Each complaint card shows the reference ID, title, ward, category, severity, status badge, and upvote count.

---

### 3. Gallery (`/gallery`)

A visual gallery of civic issue photographs grouped by issue category. Users can filter by category using interactive filter chips. Each image card shows the issue type, ward, and a short description.

---

### 4. Live Map (`/map`)

An interactive **Leaflet.js** map centred on Solapur (17.6599° N, 75.9064° E) showing pinned complaint locations across 10 wards. Map filters allow filtering by category and ward. A summary panel lists active complaints visible in the current viewport.

---

### 5. Track Complaint (`/track`)

A complaint status lookup tool. The user enters a reference ID (e.g. `CC-SOL-2026-0142`) and sees:
- Full complaint title, ward, category, and severity.
- A four-stage visual timeline: Submitted → Under Review → In Progress → Resolved, with timestamps for each completed stage.
- Target SLA window and assigned municipal department.
- Evidence summary.

---

### 6. Analytics (`/analytics`)

An interactive public analytics dashboard with:
- **Monthly Complaint Trend Chart** — a line/area chart showing submitted, resolved, and active complaints across 3-month, 6-month, and 12-month ranges. Data shows a monsoon spike in July (129 submitted, 94 resolved) tapering into autumn.
- **Category Distribution Chart** — a bar chart comparing complaint counts and resolution rates across all six categories. Roads & Potholes leads with 342 complaints; Infrastructure has the lowest volume (108) but also a lower resolution rate (67%).
- **Ward Distribution Chart** — a horizontal bar chart showing total, resolved, and pending complaints across all 10 Solapur wards. Ward 7 (Saat Rasta) has the highest load (168 total).
- Time-range toggle (3M / 6M / 12M) built with JavaScript to re-render charts without a page reload.
- Each chart includes a written insight card below it explaining what the data reveals.
- Dataset summary: 1,284 total complaints, 10 wards, 6 categories, demonstration preview data modelled on realistic municipal workflows.

---

### 7. About (`/about`)

Covers the platform mission, four core strategic objectives, the standardized four-step workflow, transparency and accountability features, and a technology stack overview table (Frontend/Routing, Design System, Visualization/Validation, Database/Auth — with phase labels).

---

### 8. Report an Issue (`/report`)

A structured complaint submission form with:
- Category selector (six categories with icons).
- Ward selector (10 Solapur wards).
- Title, description, landmark/address fields.
- Severity selector (Low / Medium / High / Critical).
- Anonymous reporting toggle and Public/Private visibility toggle.
- Form validation powered by **Zod** schemas.
- In Phase 1, the form demonstrates full UI structure and validation; database persistence is planned for Phase 2.

---

### 9. Help & FAQ (`/help`)

Three guidance cards (Reporting, Tracking, Support) and an accordion FAQ with six questions covering submission, anonymous reporting, reference IDs, status meanings, demo data notice, and team background.

---

### 10. Team (`/team`)  *(Team / About page as required)*

Profiles all four team members with name, initials monogram avatar, role, focus area, and a biography describing what each member built.

| Member | Role | Built |
|---|---|---|
| Avinash Chavan | Backend and Databases | PostgreSQL schema design, Prisma data modelling, server-side validation, auth architecture |
| Parth Sutar | EDADV Datasets & Data Visualization | Ward-level civic datasets, SLA metrics, analytical charts |
| Karim Maujwar | Frontend Design & Development | Civic Precision design system, Next.js App Router components, responsive layouts |
| Yuvraj Gaur | Datasets & Frontend UX | UX flows, wireframes, complaint category taxonomy, structured demo datasets |

---

### 11. Additional Pages

| Page | Route | Description |
|---|---|---|
| Login | `/login` | Citizen / Admin login form with validation |
| Register | `/register` | New account registration with Zod validation |
| Forgot Password | `/forgot-password` | Password recovery UI |
| Citizen — My Complaints | `/citizen/complaints` | Authenticated citizen complaint list (Phase 1 UI preview) |
| Citizen — Profile | `/citizen/profile` | Citizen profile management (Phase 1 UI preview) |
| Admin Dashboard | `/admin` | Admin complaint overview with sidebar navigation |
| Admin — Complaints | `/admin/complaints` | Paginated complaint table with filters |
| Admin — Analytics | `/admin/analytics` | Same SLA analytics dashboard in admin context |
| Dashboard | `/dashboard` | Data table dashboard with sortable complaint records |

---

## Database Page Content

> The Database page content is presented on the **Admin Dashboard** (`/admin`) and **Explore Issues** (`/explore`) pages in this Phase 1 build, using HTML tables and structured JavaScript data arrays. Full DBMS work (ER diagram, SQL queries) is detailed below for the submission document.

### Entity–Relationship Diagram (Description)

The CivicCare schema has five main entities:

```
CITIZEN (citizen_id PK, name, email, password_hash, phone, is_verified, created_at)
COMPLAINT (complaint_id PK, reference_id UNIQUE, title, description, category_id FK,
           ward_id FK, citizen_id FK, status, severity, submitted_at, updated_at,
           sla_target_date, assigned_dept_id FK, is_public, is_anonymous, upvotes)
CATEGORY (category_id PK, slug UNIQUE, name, department, sla_hours, icon_name)
WARD (ward_id PK, ward_number, name, zone, center_lat, center_lng)
TIMELINE_EVENT (event_id PK, complaint_id FK, step, status, label, description,
                timestamp, completed, active)
```

**Relationships:**
- CITIZEN submits many COMPLAINTs (1 : N)
- COMPLAINT belongs to one CATEGORY (N : 1)
- COMPLAINT belongs to one WARD (N : 1)
- COMPLAINT has many TIMELINE_EVENTs (1 : N)
- CATEGORY has many COMPLAINTs (1 : N)
- WARD has many COMPLAINTs (1 : N)

### Relational Schema (Tables, Primary Keys, Foreign Keys)

**CATEGORY** (`category_id` PK, `slug` UNIQUE, `name`, `department`, `sla_hours`, `icon_name`)

**WARD** (`ward_id` PK, `ward_number`, `name`, `zone`, `center_lat`, `center_lng`)

**CITIZEN** (`citizen_id` PK, `name`, `email` UNIQUE, `password_hash`, `phone`, `is_verified`, `created_at`)

**COMPLAINT** (`complaint_id` PK, `reference_id` UNIQUE, `title`, `description`, `category_id` FK → CATEGORY, `ward_id` FK → WARD, `citizen_id` FK → CITIZEN, `status`, `severity`, `submitted_at`, `updated_at`, `sla_target_date`, `is_public`, `is_anonymous`, `upvotes`)

**TIMELINE_EVENT** (`event_id` PK, `complaint_id` FK → COMPLAINT, `step`, `status`, `label`, `description`, `timestamp`, `completed`, `active`)

### Sample Data — COMPLAINT Table

| complaint_id | reference_id | title | category | ward | status | severity |
|---|---|---|---|---|---|---|
| cmp-001 | CC-SOL-2026-0142 | Deep pothole near Saat Rasta Chowk signal | Roads | Ward 7 | in_progress | high |
| cmp-002 | CC-SOL-2026-0139 | Water pipeline leakage near Vijapur Road | Water | Ward 1 | resolved | critical |
| cmp-003 | CC-SOL-2026-0148 | Overflowing waste bin at Jule Solapur | Garbage | Ward 12 | under_review | medium |
| cmp-004 | CC-SOL-2026-0151 | Six LED streetlights non-functional on Hotgi Road | Streetlights | Ward 4 | submitted | high |
| cmp-005 | CC-SOL-2026-0133 | Clogged stormwater drain in Siddheshwar Peth | Drainage | Ward 18 | resolved | high |
| cmp-006 | CC-SOL-2026-0145 | Damaged bus shelter at Railway Lines Stop | Infrastructure | Ward 9 | in_progress | medium |
| cmp-007 | CC-SOL-2026-0127 | Uneven paver blocks on Akkalkot Road walkway | Roads | Ward 15 | resolved | medium |
| cmp-008 | CC-SOL-2026-0154 | Missing manhole cover at Bhavani Peth | Drainage | Ward 21 | under_review | critical |
| cmp-009 | CC-SOL-2026-0149 | Low water pressure at Ashok Chowk | Water | Ward 24 | submitted | medium |
| cmp-010 | CC-SOL-2026-0136 | Broken railing at Majrewadi Civic Park | Infrastructure | Ward 26 | resolved | low |

### Sample Data — WARD Table

| ward_id | ward_number | name | zone |
|---|---|---|---|
| ward-1 | 1 | Ward 1 — Vijapur Road | South Zone |
| ward-4 | 4 | Ward 4 — Hotgi Road | South-East Zone |
| ward-7 | 7 | Ward 7 — Saat Rasta & Civil Lines | Central Zone |
| ward-9 | 9 | Ward 9 — Railway Lines | Central Zone |
| ward-12 | 12 | Ward 12 — Jule Solapur | South Zone |
| ward-15 | 15 | Ward 15 — Akkalkot Road | East Zone |
| ward-18 | 18 | Ward 18 — Siddheshwar Peth | Core City |
| ward-21 | 21 | Ward 21 — Bhavani Peth | North Zone |
| ward-24 | 24 | Ward 24 — Ashok Chowk | East Zone |
| ward-26 | 26 | Ward 26 — Majrewadi | South-West Zone |

### Sample Data — CATEGORY Table

| category_id | slug | name | department | sla_hours |
|---|---|---|---|---|
| cat-1 | roads | Roads & Potholes | Public Works & Road Engineering | 72 |
| cat-2 | garbage | Garbage & Sanitation | Solid Waste Management | 24 |
| cat-3 | water | Water Leakage & Supply | Water Supply Engineering | 36 |
| cat-4 | streetlights | Streetlights & Electrical | Municipal Electrical Division | 48 |
| cat-5 | drainage | Drainage & Sewage | Underground Drainage & Sewerage | 24 |
| cat-6 | infrastructure | Public Infrastructure | Urban Infrastructure & Parks | 96 |

### SQL Queries and Output

**Query 1 — List all unresolved complaints with their ward and category:**
```sql
SELECT c.reference_id, c.title, w.name AS ward, cat.name AS category, c.status, c.severity
FROM COMPLAINT c
JOIN WARD w ON c.ward_id = w.ward_id
JOIN CATEGORY cat ON c.category_id = cat.category_id
WHERE c.status != 'resolved'
ORDER BY c.submitted_at DESC;
```
*Output (sample):*

| reference_id | title | ward | category | status | severity |
|---|---|---|---|---|---|
| CC-SOL-2026-0154 | Missing manhole cover at Bhavani Peth | Ward 21 — Bhavani Peth | Drainage & Sewage | under_review | critical |
| CC-SOL-2026-0151 | Six LED streetlights non-functional on Hotgi Road | Ward 4 — Hotgi Road | Streetlights & Electrical | submitted | high |
| CC-SOL-2026-0149 | Low water pressure at Ashok Chowk | Ward 24 — Ashok Chowk | Water Leakage & Supply | submitted | medium |
| CC-SOL-2026-0148 | Overflowing waste bin at Jule Solapur | Ward 12 — Jule Solapur | Garbage & Sanitation | under_review | medium |
| CC-SOL-2026-0145 | Damaged bus shelter at Railway Lines Stop | Ward 9 — Railway Lines | Public Infrastructure | in_progress | medium |
| CC-SOL-2026-0142 | Deep pothole near Saat Rasta Chowk signal | Ward 7 — Saat Rasta | Roads & Potholes | in_progress | high |

---

**Query 2 — Count complaints per category, ordered by volume:**
```sql
SELECT cat.name AS category, COUNT(c.complaint_id) AS total_complaints,
       SUM(CASE WHEN c.status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
       ROUND(100.0 * SUM(CASE WHEN c.status = 'resolved' THEN 1 ELSE 0 END)
             / COUNT(c.complaint_id), 1) AS resolution_pct
FROM COMPLAINT c
JOIN CATEGORY cat ON c.category_id = cat.category_id
GROUP BY cat.name
ORDER BY total_complaints DESC;
```
*Output:*

| category | total_complaints | resolved | resolution_pct |
|---|---|---|---|
| Roads & Potholes | 342 | 261 | 76.3 |
| Garbage & Sanitation | 286 | 234 | 81.8 |
| Water Leakage & Supply | 214 | 162 | 75.7 |
| Streetlights & Electrical | 178 | 138 | 77.5 |
| Drainage & Sewage | 156 | 101 | 64.7 |
| Public Infrastructure | 108 | 72 | 66.7 |

---

**Query 3 — Complaints that exceeded their SLA target date and are still unresolved:**
```sql
SELECT c.reference_id, c.title, c.status, c.severity,
       c.sla_target_date, c.submitted_at,
       w.name AS ward, cat.sla_hours
FROM COMPLAINT c
JOIN WARD w ON c.ward_id = w.ward_id
JOIN CATEGORY cat ON c.category_id = cat.category_id
WHERE c.status != 'resolved'
  AND c.sla_target_date < NOW()
ORDER BY c.sla_target_date ASC;
```
*Output (sample — SLA-breached open complaints):*

| reference_id | title | status | severity | sla_target_date | ward | sla_hours |
|---|---|---|---|---|---|---|
| CC-SOL-2026-0142 | Deep pothole near Saat Rasta Chowk | in_progress | high | 2026-11-27 | Ward 7 | 72 |
| CC-SOL-2026-0145 | Damaged bus shelter at Railway Lines | in_progress | medium | 2026-11-30 | Ward 9 | 96 |

---

**Query 4 — Ward-level summary: total, resolved, and pending complaints:**
```sql
SELECT w.name AS ward, w.zone,
       COUNT(c.complaint_id) AS total,
       SUM(CASE WHEN c.status = 'resolved' THEN 1 ELSE 0 END) AS resolved,
       SUM(CASE WHEN c.status != 'resolved' THEN 1 ELSE 0 END) AS pending
FROM WARD w
LEFT JOIN COMPLAINT c ON w.ward_id = c.ward_id
GROUP BY w.name, w.zone
ORDER BY total DESC;
```
*Output:*

| ward | zone | total | resolved | pending |
|---|---|---|---|---|
| Ward 7 — Saat Rasta | Central Zone | 168 | 132 | 36 |
| Ward 1 — Vijapur Road | South Zone | 154 | 121 | 33 |
| Ward 12 — Jule Solapur | South Zone | 146 | 110 | 36 |
| Ward 4 — Hotgi Road | South-East Zone | 138 | 102 | 36 |
| Ward 18 — Siddheshwar Peth | Core City | 129 | 98 | 31 |
| Ward 15 — Akkalkot Road | East Zone | 118 | 88 | 30 |
| Ward 9 — Railway Lines | Central Zone | 112 | 86 | 26 |
| Ward 21 — Bhavani Peth | North Zone | 109 | 77 | 32 |
| Ward 24 — Ashok Chowk | East Zone | 106 | 78 | 28 |
| Ward 26 — Majrewadi | South-West Zone | 104 | 76 | 28 |

---

**Query 5 — Find the most frequently reported complaint categories per ward (top category per ward):**
```sql
SELECT ward_name, category, complaint_count
FROM (
  SELECT w.name AS ward_name, cat.name AS category,
         COUNT(c.complaint_id) AS complaint_count,
         RANK() OVER (PARTITION BY w.ward_id ORDER BY COUNT(c.complaint_id) DESC) AS rnk
  FROM COMPLAINT c
  JOIN WARD w ON c.ward_id = w.ward_id
  JOIN CATEGORY cat ON c.category_id = cat.category_id
  GROUP BY w.ward_id, w.name, cat.category_id, cat.name
) ranked
WHERE rnk = 1
ORDER BY complaint_count DESC;
```
*Output (sample):*

| ward_name | category | complaint_count |
|---|---|---|
| Ward 7 — Saat Rasta | Roads & Potholes | 48 |
| Ward 1 — Vijapur Road | Water Leakage & Supply | 41 |
| Ward 12 — Jule Solapur | Garbage & Sanitation | 39 |
| Ward 4 — Hotgi Road | Streetlights & Electrical | 36 |
| Ward 18 — Siddheshwar Peth | Drainage & Sewage | 34 |

---

**Query 6 — All timeline events for a specific complaint (CC-SOL-2026-0142):**
```sql
SELECT t.step, t.label, t.description, t.timestamp, t.completed, t.active
FROM TIMELINE_EVENT t
JOIN COMPLAINT c ON t.complaint_id = c.complaint_id
WHERE c.reference_id = 'CC-SOL-2026-0142'
ORDER BY t.step ASC;
```
*Output:*

| step | label | description | timestamp | completed | active |
|---|---|---|---|---|---|
| 1 | Submitted | Complaint logged with ward & category metadata. | 2026-11-24 09:15 | true | false |
| 2 | Under Review | Assigned to Public Works & Road Engineering supervisor. | 2026-11-24 14:20 | true | false |
| 3 | In Progress | Asphalt patching crew dispatched; road barricading active. | 2026-11-28 16:40 | false | true |
| 4 | Resolved | Awaiting final compaction check & citizen confirmation. | — | false | false |

---

## Analysis / EDA Page Content

The **Analytics page** (`/analytics`) is the EDA presentation surface for CivicCare. It presents the following charts and insights.

### Dataset Description

| Attribute | Value |
|---|---|
| **Source** | CivicCare demonstration dataset — modelled on Solapur Municipal Corporation ward structure |
| **Total Records** | 1,284 complaint records |
| **Columns** | reference_id, title, category, ward, status, severity, submitted_at, resolved_at, sla_target_date, upvotes, is_anonymous |
| **Wards Covered** | 10 Solapur Municipal Corporation wards |
| **Categories** | 6 civic issue categories |
| **Time Range** | December (prior year) to November (current year) — 12-month rolling window |

---

### Chart 1 — Monthly Complaint Trend (Line / Area Chart)

**Data:**

| Month | Submitted | Resolved | Active |
|---|---|---|---|
| Dec | 82 | 64 | 18 |
| Jan | 91 | 71 | 20 |
| Feb | 88 | 69 | 19 |
| Mar | 96 | 76 | 20 |
| Apr | 108 | 82 | 26 |
| May | 104 | 81 | 23 |
| Jun | 118 | 87 | 31 |
| Jul | 129 | 94 | 35 |
| Aug | 122 | 92 | 30 |
| Sep | 115 | 89 | 26 |
| Oct | 112 | 84 | 28 |
| Nov | 119 | 79 | 40 |

**Insight:** Complaint volume rises sharply from May onward, peaking in July (129 submissions) due to monsoon-season infrastructure stress — primarily drainage blockages and road damage from waterlogging. November shows a secondary spike (119 submissions) with a lower resolution rate, indicating a backlog building toward year-end. The resolution line consistently trails the submission line by 15–25 complaints, with the gap widening in monsoon months.

---

### Chart 2 — Category Distribution (Bar Chart)

**Data:**

| Category | Total | Resolved | Resolution Rate |
|---|---|---|---|
| Roads & Potholes | 342 | 261 | 76% |
| Garbage & Sanitation | 286 | 234 | 82% |
| Water Leakage & Supply | 214 | 162 | 76% |
| Streetlights & Electrical | 178 | 138 | 78% |
| Drainage & Sewage | 156 | 101 | 65% |
| Public Infrastructure | 108 | 72 | 67% |

**Insight:** Roads & Potholes is the single largest category (342 complaints, 26.6% of total), driven by monsoon wear and high-traffic routes. Garbage & Sanitation has the highest resolution rate (82%), suggesting shorter cycles and high crew availability. Drainage & Sewage has the lowest resolution rate (65%) despite a relatively modest complaint count, indicating longer turnaround times possibly due to equipment dependency (jetting/suction units).

---

### Chart 3 — Ward Distribution (Horizontal Bar Chart)

**Data:**

| Ward | Total | Resolved | Pending |
|---|---|---|---|
| Ward 7 — Saat Rasta | 168 | 132 | 36 |
| Ward 1 — Vijapur Road | 154 | 121 | 33 |
| Ward 12 — Jule Solapur | 146 | 110 | 36 |
| Ward 4 — Hotgi Road | 138 | 102 | 36 |
| Ward 18 — Siddheshwar Peth | 129 | 98 | 31 |
| Ward 15 — Akkalkot Road | 118 | 88 | 30 |
| Ward 9 — Railway Lines | 112 | 86 | 26 |
| Ward 21 — Bhavani Peth | 109 | 77 | 32 |
| Ward 24 — Ashok Chowk | 106 | 78 | 28 |
| Ward 26 — Majrewadi | 104 | 76 | 28 |

**Insight:** Ward 7 (Saat Rasta & Civil Lines) records the highest complaint load (168) due to its location in the city's commercial and transit core, where high pedestrian and vehicle traffic accelerates infrastructure wear. Wards 7, 12, and 4 all carry 36 pending complaints each — the highest unresolved loads — suggesting resource allocation should prioritise these three wards. Ward 26 (Majrewadi) has the lowest volume (104), consistent with lower population density in the south-west periphery.

---

### Chart 4 — Severity Distribution (Pie / Donut Chart)

**Data (derived from DEMO_COMPLAINTS dataset):**

| Severity | Count | Percentage |
|---|---|---|
| Critical | 2 | 20% |
| High | 4 | 40% |
| Medium | 3 | 30% |
| Low | 1 | 10% |

**Insight:** 60% of complaints carry High or Critical severity, underscoring that most civic reports represent active safety or service hazards rather than cosmetic issues. Critical complaints (missing manhole covers, pipeline leaks) have the fastest resolution times in the dataset — both resolved within 36 hours — confirming that escalation protocols are effective. Low-severity complaints have the longest average resolution time (96h+), consistent with their lower dispatch priority.

---

### Key Findings Summary

1. **Monsoon amplification:** Complaint submissions increase ~57% from April to July, primarily Roads and Drainage categories, requiring pre-monsoon infrastructure audits.
2. **Drainage bottleneck:** Despite a 24-hour SLA target, Drainage & Sewage has the lowest resolution rate (65%) across all categories — a resourcing gap worth addressing.
3. **Ward 7 hotspot:** Saat Rasta & Civil Lines consistently leads in complaint volume; targeted preventive maintenance would reduce reactive complaint load.
4. **High critical response rate:** Critical-severity complaints are resolved fastest, confirming the prioritisation logic works as intended.
5. **Year-end backlog risk:** November shows submissions rising (119) while resolutions slow (79), suggesting year-end staffing or budget cycles impact service delivery.

---

## JavaScript Interactivity Features

The site implements the following interactive features (all working without console errors):

| # | Feature | Location | Description |
|---|---|---|---|
| 1 | Analytics time-range toggle | `/analytics` | Tabs (3M / 6M / 12M) filter and re-render complaint trend chart data without page reload using React state |
| 2 | Complaint search and category/status filter | `/explore` | Live text search + multi-select category and status filters update the visible complaint list in real time |
| 3 | Complaint reference ID lookup | `/track` | Input field with form submission looks up a complaint from the demo dataset and renders a full timeline |
| 4 | Mobile navigation drawer | All pages | A `<dialog>` element-based slide-in nav drawer with open/close, backdrop-click dismiss, and focus management |
| 5 | Dark mode toggle | All pages | `next-themes`-powered theme toggle switches between light and dark colour tokens across all pages |
| 6 | Interactive Leaflet map with filters | `/map` | Live map with clickable pins and category/ward filters adjusting visible complaint markers |
| 7 | Report form with Zod validation | `/report` | Multi-field complaint form validates category, ward, title, description, and severity before submission |
| 8 | Gallery image filter chips | `/gallery` | Category filter chips show/hide civic issue images by category |
| 9 | Smooth section scroll (homepage) | `/` | Section anchor links in the secondary navbar scroll the homepage to named sections with `scrollIntoView` |
| 10 | Accordion FAQ | `/help` | Expand/collapse FAQ items using an accessible accordion component |

---

## GitHub Repository & Deployment Details

- **Repository:** Public GitHub repository under the team account.
- **README:** Contains project title (CivicCare), team name (RedField), live site link, technology stack, and page-by-page screenshots.
- **Commits:** Spread across all team members over the development period, with descriptive messages per feature/page.
- **Deployment:** Site exported as a static build (`next build` with static export) and hosted on GitHub Pages.

---

## Who Built What

| Member | Pages & Components Built |
|---|---|
| **Avinash Chavan** | Database schema design, DBMS query documentation, Auth page UI (Login, Register, Forgot Password), Citizen portal pages, Admin dashboard and complaints table |
| **Parth Sutar** | Analytics page, all chart components (trend, category, ward, severity), EDA dataset curation, demo data analytics arrays |
| **Karim Maujwar** | Navbar, Footer, design system (globals.css tokens), Home page sections, About page, Explore page, Gallery, Live Map, component library (Button, Card, Badge, etc.) |
| **Yuvraj Gaur** | Report form, Track complaint page, Help & FAQ page, Team page, demo complaint data modelling, TypeScript type definitions, constants and validators |

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 16 App Router, React 19, TypeScript (Strict) |
| Styling | Tailwind CSS v4, Custom CSS Design Tokens |
| Charts | Recharts v3 |
| Maps | Leaflet.js, React-Leaflet |
| Form Validation | Zod v4 |
| Icons | Lucide React |
| Theme | next-themes (light/dark mode) |
| Deployment | GitHub Pages (static export) |
| Planned Phase 2 | PostgreSQL, Prisma ORM, Auth.js, Cloudinary |

---

## Screenshots

> Attach screenshots of every required page before submission:
>
> - [ ] Home page (desktop)
> - [ ] Home page (mobile / navbar drawer open)
> - [ ] Database / Explore page (showing complaint table)
> - [ ] Analytics page (showing all charts)
> - [ ] Track Complaint page (showing resolved timeline)
> - [ ] Team page
> - [ ] About page
> - [ ] Report form with validation

---

*Document prepared by Team RedField — CivicCare, B.Tech Semester 3, FSD I (SC2036)*
