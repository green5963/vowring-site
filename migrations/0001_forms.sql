-- D1 schema for the two forms. Apply separately to the preview and production databases.
CREATE TABLE IF NOT EXISTS seed_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (locale IN ('en','th','vi','id')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT,
  message TEXT,
  consent_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS partner_enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locale TEXT NOT NULL CHECK (locale IN ('en','th','vi','id')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organisation TEXT NOT NULL,
  partner_type TEXT NOT NULL,
  message TEXT NOT NULL,
  consent_at TEXT NOT NULL
);
