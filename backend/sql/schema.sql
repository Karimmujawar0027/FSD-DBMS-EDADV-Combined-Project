-- =============================================================================
-- CivicCare / SC2110 DBMS — Phase 5: Normalized MySQL Schema (DDL)
-- Source Dataset : Merged_Dataset_2020-2025_100k.csv (100,000 rows, 11 columns)
-- Normalization  : 3NF / BCNF (derived from Phase 2 ER & Phase 4 Decomposition)
-- Target Engine  : MySQL 8.0+ (InnoDB, utf8mb4)
-- Scope Note     : DDL only — 100k row ingestion belongs to Phase 6 (data.sql).
-- =============================================================================

CREATE DATABASE IF NOT EXISTS civiccare_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE civiccare_db;

-- Drop tables in reverse dependency (FK-safe) order for clean re-runs
DROP TABLE IF EXISTS grievances;
DROP TABLE IF EXISTS sub_categories;
DROP TABLE IF EXISTS source_files;
DROP TABLE IF EXISTS grievance_statuses;
DROP TABLE IF EXISTS staff;
DROP TABLE IF EXISTS wards;
DROP TABLE IF EXISTS categories;

-- =============================================================================
-- 1. categories (31 unique values; observed max length ~29 chars)
-- =============================================================================
CREATE TABLE categories (
  category_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_categories PRIMARY KEY (category_id),
  CONSTRAINT uq_categories_name UNIQUE (category_name),
  CONSTRAINT chk_categories_name_nonempty CHECK (CHAR_LENGTH(TRIM(category_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. sub_categories (Weak entity owned by categories; 180 unique pairs across
--    176 distinct labels — resolves 'Encroachment', 'Potholes', 'Others' across
--    multiple parent categories; observed max length ~72 chars)
-- =============================================================================
CREATE TABLE sub_categories (
  sub_category_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id       INT UNSIGNED NOT NULL,
  sub_category_name VARCHAR(120) NOT NULL,
  created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_sub_categories PRIMARY KEY (sub_category_id),
  CONSTRAINT uq_sub_categories_cat_name UNIQUE (category_id, sub_category_name),
  CONSTRAINT fk_sub_categories_category
    FOREIGN KEY (category_id) REFERENCES categories (category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_sub_categories_name_nonempty CHECK (CHAR_LENGTH(TRIM(sub_category_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. wards (198 unique municipal wards; observed max length ~31 chars)
-- =============================================================================
CREATE TABLE wards (
  ward_id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ward_name  VARCHAR(100) NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_wards PRIMARY KEY (ward_id),
  CONSTRAINT uq_wards_name UNIQUE (ward_name),
  CONSTRAINT chk_wards_name_nonempty CHECK (CHAR_LENGTH(TRIM(ward_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 4. staff (1,206 unique staff names; observed max length ~49 chars;
--    512 staff appear across multiple wards, so independent of wards)
-- =============================================================================
CREATE TABLE staff (
  staff_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  staff_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_staff PRIMARY KEY (staff_id),
  CONSTRAINT uq_staff_name UNIQUE (staff_name),
  CONSTRAINT chk_staff_name_nonempty CHECK (CHAR_LENGTH(TRIM(staff_name)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 5. grievance_statuses (8 canonical statuses; observed max length ~18 chars)
-- =============================================================================
CREATE TABLE grievance_statuses (
  status_id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status_name VARCHAR(40)  NOT NULL DEFAULT 'Registered',
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_grievance_statuses PRIMARY KEY (status_id),
  CONSTRAINT uq_grievance_statuses_name UNIQUE (status_name),
  CONSTRAINT chk_grievance_statuses_valid CHECK (
    status_name IN (
      'Closed',
      'In Progress',
      'Long Term Solution',
      'Non Relevant',
      'ReOpen',
      'Registered',
      'Rejected',
      'Resolved'
    )
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 6. source_files (6 yearly CSV files: Dataset 2020.csv .. 2024.csv &
--    Ward-level grievances filed in 2025.csv; observed max length ~39 chars)
-- =============================================================================
CREATE TABLE source_files (
  source_file_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  file_name      VARCHAR(100) NOT NULL,
  dataset_year   SMALLINT     NOT NULL,
  ingested_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT pk_source_files PRIMARY KEY (source_file_id),
  CONSTRAINT uq_source_files_name UNIQUE (file_name),
  CONSTRAINT chk_source_files_name_nonempty CHECK (CHAR_LENGTH(TRIM(file_name)) > 0),
  CONSTRAINT chk_source_files_year CHECK (dataset_year BETWEEN 2020 AND 2026)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 7. grievances (100,000 rows; Complaint ID ~20,004,264..20,771,688 -> BIGINT)
--    - References sub_categories (not categories) to preserve 3NF/BCNF.
--    - staff_id and status_id are nullable to preserve the 6 & 8 raw NULLs.
--    - grievance_year is STORED GENERATED from grievance_date to eliminate the
--      3NF transitive dependency (complaint_id -> grievance_date -> year) while
--      supporting indexed year filtering.
--    - staff_remarks uses MEDIUMTEXT to safely hold values up to 12,292+ chars.
-- =============================================================================
CREATE TABLE grievances (
  complaint_id    BIGINT       NOT NULL,
  source_file_id  INT UNSIGNED NOT NULL,
  source_row_id   INT UNSIGNED NOT NULL,
  sub_category_id INT UNSIGNED NOT NULL,
  ward_id         INT UNSIGNED NOT NULL,
  staff_id        INT UNSIGNED NULL     DEFAULT NULL,
  status_id       INT UNSIGNED NULL     DEFAULT NULL,
  grievance_date  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  grievance_year  SMALLINT     GENERATED ALWAYS AS (YEAR(grievance_date)) STORED,
  staff_remarks   MEDIUMTEXT   NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT pk_grievances PRIMARY KEY (complaint_id),
  CONSTRAINT uq_grievances_source_row UNIQUE (source_file_id, source_row_id),

  CONSTRAINT fk_grievances_source_file
    FOREIGN KEY (source_file_id) REFERENCES source_files (source_file_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_grievances_sub_category
    FOREIGN KEY (sub_category_id) REFERENCES sub_categories (sub_category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_grievances_ward
    FOREIGN KEY (ward_id) REFERENCES wards (ward_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_grievances_staff
    FOREIGN KEY (staff_id) REFERENCES staff (staff_id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,

  CONSTRAINT fk_grievances_status
    FOREIGN KEY (status_id) REFERENCES grievance_statuses (status_id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,

  CONSTRAINT chk_grievances_complaint_id CHECK (complaint_id > 0),
  CONSTRAINT chk_grievances_date_range CHECK (
    grievance_date >= '2020-01-01 00:00:00'
    AND grievance_date < '2027-01-01 00:00:00'
  ),

  INDEX idx_grievances_sub_category (sub_category_id),
  INDEX idx_grievances_ward_year (ward_id, grievance_year),
  INDEX idx_grievances_staff (staff_id),
  INDEX idx_grievances_status_date (status_id, grievance_date),
  INDEX idx_grievances_date (grievance_date),
  INDEX idx_grievances_year (grievance_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
