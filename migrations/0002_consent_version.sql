-- Records which consent wording the person saw (越南新法等要求同意可举证; pm 12-02 22:05, P0-14).
-- SQLite cannot ADD COLUMN ... NOT NULL without a default, so existing rows (none expected: only test rows) get 'unversioned'.
-- The API always writes the real value (seed-v1 / partners-v1, constants in functions/_lib/forms.ts), taken from the server, not the request.
-- Bump the constant AND the copy together whenever the consent sentence changes. Apply to the preview and production databases separately.
ALTER TABLE seed_applications ADD COLUMN consent_version TEXT NOT NULL DEFAULT 'unversioned';
ALTER TABLE partner_enquiries ADD COLUMN consent_version TEXT NOT NULL DEFAULT 'unversioned';
