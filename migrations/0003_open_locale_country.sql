-- 0003 · Open the locale / country columns for the second batch of languages (P0-35: zh-hans zh-hant ja ko).
-- Why: 0001 pinned locale to ('en','th','vi','id') and country to a fixed list. SQLite cannot change a CHECK
-- constraint in place, so each table is rebuilt. Which locales/countries may be submitted is decided by the API
-- only (functions/_lib/forms.ts); the database just checks the shape (lowercase letters / hyphen, bounded length),
-- so the third batch (ms, fil, my, km, lo) needs no further migration.
--
-- Safe by construction:
--   * deletes nothing — the old tables are kept as seed_applications_v1 / partner_enquiries_v1 (backup);
--   * the new tables have the same columns in the same order as 0001 + 0002, so the old code keeps working
--     (INSERT by column name, ON CONFLICT(email) needs the UNIQUE on email, which is kept);
--   * the new table is built and filled BEFORE the old one is renamed, so the table name is missing only
--     between two RENAME statements (milliseconds); step 5 copies any row that arrived during the copy
--     (by email, with a new id — then the runbook's EXCEPT check shows that row; the runbook says how to read it).
--   * every statement is safe to run as one file (wrangler d1 execute --file) or one by one (D1 console).
--
-- Apply to the preview database first, then production (export first). Runbooks:
--   工单/P0-35/操作单_迁移0003_预览_*.md, 工单/P0-35/操作单_迁移0003_生产_*.md
-- Rollback (only while nothing new needs keeping; see runbook):
--   ALTER TABLE seed_applications RENAME TO seed_applications_0003;
--   ALTER TABLE seed_applications_v1 RENAME TO seed_applications;
--   (same for partner_enquiries)
-- Known difference: AUTOINCREMENT's high-water mark is not carried over, so the id of a row that was deleted
-- before the migration (e.g. a removed test row) can be used again. Nothing references id.

-- 1. New tables (same columns and order as 0001 + 0002; only the locale / country checks change)
CREATE TABLE seed_applications_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (length(locale) BETWEEN 2 AND 15 AND locale NOT GLOB '*[^a-z-]*' AND substr(locale, 1, 1) <> '-'),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL CHECK (length(country) BETWEEN 2 AND 8 AND country NOT GLOB '*[^a-z]*'),
  phone_os TEXT NOT NULL CHECK (phone_os IN ('ios','android')),
  interests TEXT, -- optional; comma-separated subset of sleep,stress,activity,other
  consent_at TEXT NOT NULL,
  consent_version TEXT NOT NULL DEFAULT 'unversioned'
);
CREATE TABLE partner_enquiries_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (length(locale) BETWEEN 2 AND 15 AND locale NOT GLOB '*[^a-z-]*' AND substr(locale, 1, 1) <> '-'),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  organisation TEXT NOT NULL,
  job_title TEXT, -- optional
  country TEXT NOT NULL CHECK (length(country) BETWEEN 2 AND 8 AND country NOT GLOB '*[^a-z]*'),
  partner_type TEXT NOT NULL CHECK (partner_type IN ('distribution','media','investment','technology','other')),
  message TEXT NOT NULL,
  consent_at TEXT NOT NULL,
  consent_version TEXT NOT NULL DEFAULT 'unversioned'
);

-- 2. Copy every row, column by column (ids kept)
INSERT INTO seed_applications_new (id,created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version)
  SELECT id,created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version FROM seed_applications;
INSERT INTO partner_enquiries_new (id,created_at,locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version)
  SELECT id,created_at,locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version FROM partner_enquiries;

-- 3. Keep the old tables as backups
ALTER TABLE seed_applications RENAME TO seed_applications_v1;
ALTER TABLE partner_enquiries RENAME TO partner_enquiries_v1;

-- 4. Put the new tables in place
ALTER TABLE seed_applications_new RENAME TO seed_applications;
ALTER TABLE partner_enquiries_new RENAME TO partner_enquiries;

-- 5. Rows that reached the old table between step 2 and step 3 (normally none; safe to re-run).
--    Matched by email (UNIQUE); such a row gets a new id, because its old id may already be taken in the new table.
INSERT INTO seed_applications (created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version)
  SELECT created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version FROM seed_applications_v1
  WHERE email NOT IN (SELECT email FROM seed_applications);
INSERT INTO partner_enquiries (created_at,locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version)
  SELECT created_at,locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version FROM partner_enquiries_v1
  WHERE email NOT IN (SELECT email FROM partner_enquiries);
