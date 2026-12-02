-- D1 schema for the two forms. Apply separately to the preview and production databases.
-- Columns follow the MVP fields in S1 / PA1 and the copy keys in P0-16 (form.*, seed.*, partners.*).
-- country: ISO 3166-1 alpha-2 lowercase (bn kh id la my mm ph sg th tl vn) or 'other'.
-- email is stored lower-cased and trimmed by the API; UNIQUE makes a repeat email a silent no-op (INSERT ... ON CONFLICT DO NOTHING); the API answers exactly as for a first submission (S4, pm 12-02).
CREATE TABLE IF NOT EXISTS seed_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (locale IN ('en','th','vi','id')),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL CHECK (country IN ('bn','kh','id','la','my','mm','ph','sg','th','tl','vn','other')),
  phone_os TEXT NOT NULL CHECK (phone_os IN ('ios','android')),
  interests TEXT, -- optional; comma-separated subset of sleep,stress,activity,other
  consent_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS partner_enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (locale IN ('en','th','vi','id')),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  organisation TEXT NOT NULL,
  job_title TEXT, -- optional
  country TEXT NOT NULL CHECK (country IN ('bn','kh','id','la','my','mm','ph','sg','th','tl','vn','other')),
  partner_type TEXT NOT NULL CHECK (partner_type IN ('distribution','media','investment','technology','other')),
  message TEXT NOT NULL,
  consent_at TEXT NOT NULL
);
