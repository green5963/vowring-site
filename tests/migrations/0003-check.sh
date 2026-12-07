#!/bin/sh
# Rehearses migrations/0003 on a throwaway SQLite file: 0001 + 0002 + sample rows → 0003 → checks → rollback.
# Usage: sh tests/migrations/0003-check.sh   (needs the sqlite3 CLI; not part of CI)
set -u
cd "$(dirname "$0")/../.."
DB="$(mktemp -d)/d1.sqlite"
pass=0; fail=0
ok()   { pass=$((pass+1)); echo "✓ $1"; }
bad()  { fail=$((fail+1)); echo "✗ $1"; }
q()    { sqlite3 "$DB" "$1" 2>&1; }
expect() { got="$(q "$2")"; [ "$got" = "$3" ] && ok "$1" || bad "$1 — got [$got] want [$3]"; }
rejects() { out="$(q "$2")"; case "$out" in *constraint*|*CHECK*|*UNIQUE*) ok "$1";; *) bad "$1 — got [$out]";; esac; }

sqlite3 "$DB" < migrations/0001_forms.sql
sqlite3 "$DB" < migrations/0002_consent_version.sql
SEED="INSERT INTO seed_applications (locale,name,email,country,phone_os,interests,consent_at,consent_version) VALUES"
PART="INSERT INTO partner_enquiries (locale,name,email,organisation,job_title,country,partner_type,message,consent_at,consent_version) VALUES"
q "$SEED ('en','A','a@x.co','th','ios','sleep,stress','2026-12-05T10:00:00Z','seed-v1');"
q "$SEED ('th','B','b@x.co','other','android',NULL,'2026-12-05T10:01:00Z','seed-v1');"
q "$SEED ('vi','Deleted','gone@x.co','vn','ios',NULL,'2026-12-05T10:02:00Z','seed-v1');"
q "DELETE FROM seed_applications WHERE email='gone@x.co';"
q "$SEED ('id','C','c@x.co','id','android','other','2026-12-05T10:03:00Z','unversioned');"
q "$PART ('en','P','p@x.co','Org',NULL,'sg','media','hi','2026-12-05T11:00:00Z','partners-v1');"
before_seed="$(q 'SELECT COUNT(*) FROM seed_applications;')"; before_part="$(q 'SELECT COUNT(*) FROM partner_enquiries;')"

out="$(sqlite3 "$DB" < migrations/0003_open_locale_country.sql 2>&1)"; [ -z "$out" ] && ok "0003 runs clean" || bad "0003 output: $out"

expect "seed rows equal (v1 = new = before)" "SELECT (SELECT COUNT(*) FROM seed_applications_v1)||'/'||(SELECT COUNT(*) FROM seed_applications);" "$before_seed/$before_seed"
expect "partner rows equal" "SELECT (SELECT COUNT(*) FROM partner_enquiries_v1)||'/'||(SELECT COUNT(*) FROM partner_enquiries);" "$before_part/$before_part"
expect "seed v1 EXCEPT new = 0" "SELECT COUNT(*) FROM (SELECT * FROM seed_applications_v1 EXCEPT SELECT * FROM seed_applications);" "0"
expect "seed new EXCEPT v1 = 0" "SELECT COUNT(*) FROM (SELECT * FROM seed_applications EXCEPT SELECT * FROM seed_applications_v1);" "0"
expect "partner v1 EXCEPT new = 0" "SELECT COUNT(*) FROM (SELECT * FROM partner_enquiries_v1 EXCEPT SELECT * FROM partner_enquiries);" "0"
expect "same columns, same order (seed)" "SELECT group_concat(name) FROM (SELECT name FROM pragma_table_info('seed_applications'));" "$(q "SELECT group_concat(name) FROM (SELECT name FROM pragma_table_info('seed_applications_v1'));")"
expect "same columns, same order (partner)" "SELECT group_concat(name) FROM (SELECT name FROM pragma_table_info('partner_enquiries'));" "$(q "SELECT group_concat(name) FROM (SELECT name FROM pragma_table_info('partner_enquiries_v1'));")"
expect "no *_new tables left" "SELECT COUNT(*) FROM sqlite_master WHERE name LIKE '%\_new' ESCAPE '\\';" "0"
expect "email UNIQUE kept (seed, partner)" "SELECT COUNT(*) FROM pragma_index_list('seed_applications') WHERE \"unique\"=1;" "1"
expect "email UNIQUE kept (partner)" "SELECT COUNT(*) FROM pragma_index_list('partner_enquiries') WHERE \"unique\"=1;" "1"
expect "integrity_check" "PRAGMA integrity_check;" "ok"

# Old code, unchanged statements (functions/api/seed.ts, partners.ts on main)
OLD_SEED="INSERT INTO seed_applications (locale,name,email,country,phone_os,interests,consent_at,consent_version) VALUES"
expect "old code insert (en) ok" "$OLD_SEED ('en','New','new@x.co','my','ios',NULL,'t','seed-v1') ON CONFLICT(email) DO NOTHING; SELECT changes();" "1"
expect "old code repeat email = silent no-op" "$OLD_SEED ('en','New','new@x.co','my','ios',NULL,'t','seed-v1') ON CONFLICT(email) DO NOTHING; SELECT changes();" "0"
expect "old code partner insert ok" "$PART ('vi','Q','q@x.co','Org',NULL,'other','technology','m','t','partners-v1') ON CONFLICT(email) DO NOTHING; SELECT changes();" "1"
for l in zh-hans zh-hant ja ko ms fil; do
  expect "new locale $l accepted" "$OLD_SEED ('$l','N','$l@x.co','other','ios',NULL,'t','seed-v1'); SELECT changes();" "1"
done
expect "new country jp accepted" "$OLD_SEED ('ja','N','jp@x.co','jp','ios',NULL,'t','seed-v1'); SELECT changes();" "1"
expect "partner zh-hant accepted" "$PART ('zh-hant','R','r@x.co','Org',NULL,'other','media','m','t','partners-v1'); SELECT changes();" "1"
rejects "locale zh-Hans (uppercase) rejected" "$OLD_SEED ('zh-Hans','N','u1@x.co','other','ios',NULL,'t','seed-v1');"
rejects "locale en_US rejected" "$OLD_SEED ('en_US','N','u2@x.co','other','ios',NULL,'t','seed-v1');"
rejects "locale '' rejected" "$OLD_SEED ('','N','u3@x.co','other','ios',NULL,'t','seed-v1');"
rejects "locale '-x' rejected" "$OLD_SEED ('-x','N','u4@x.co','other','ios',NULL,'t','seed-v1');"
rejects "locale 16 chars rejected" "$OLD_SEED ('abcdefghijklmnop','N','u5@x.co','other','ios',NULL,'t','seed-v1');"
rejects "country JP (uppercase) rejected" "$OLD_SEED ('ja','N','u6@x.co','JP','ios',NULL,'t','seed-v1');"
rejects "country 'x' rejected" "$OLD_SEED ('ja','N','u7@x.co','x','ios',NULL,'t','seed-v1');"
rejects "phone_os check kept" "$OLD_SEED ('ja','N','u8@x.co','jp','windows',NULL,'t','seed-v1');"
rejects "partner_type check kept" "$PART ('ja','S','s@x.co','Org',NULL,'jp','retail','m','t','partners-v1');"
rejects "NULL consent_version rejected" "$OLD_SEED ('ja','N','u9@x.co','jp','ios',NULL,'t',NULL);"
expect "default consent_version kept" "INSERT INTO seed_applications (locale,name,email,country,phone_os,consent_at) VALUES ('en','D','d@x.co','th','ios','t'); SELECT consent_version FROM seed_applications WHERE email='d@x.co';" "unversioned"
expect "new ids continue after max(id)" "SELECT MIN(id) > (SELECT MAX(id) FROM seed_applications_v1) FROM seed_applications WHERE id NOT IN (SELECT id FROM seed_applications_v1);" "1"

# Step 5 (delta) is safe to re-run
n="$(q 'SELECT COUNT(*) FROM seed_applications;')"
sed -n '/^-- 5\./,$p' migrations/0003_open_locale_country.sql | sqlite3 "$DB"
expect "delta step re-run adds nothing" "SELECT COUNT(*) FROM seed_applications;" "$n"
# Delta step picks up a row that reached the backup table late
q "INSERT INTO seed_applications_v1 (locale,name,email,country,phone_os,consent_at,consent_version) VALUES ('en','Late','late@x.co','th','ios','t','seed-v1');"
sed -n '/^-- 5\./,$p' migrations/0003_open_locale_country.sql | sqlite3 "$DB" 2>&1 | grep . && bad "delta step errored"
expect "delta step copies a late row" "SELECT COUNT(*) FROM seed_applications WHERE email='late@x.co';" "1"

# Re-running the whole file must fail without touching data
cp "$DB" "$DB.pre-rerun"
rerun="$(sqlite3 "$DB" < migrations/0003_open_locale_country.sql 2>&1)"
case "$rerun" in *"already"*|*"exists"*) ok "whole-file re-run stops with an error";; *) bad "whole-file re-run: [$rerun]";; esac
expect "re-run: live seed table rows unchanged" "SELECT COUNT(*) FROM seed_applications;" "$(sqlite3 "$DB.pre-rerun" 'SELECT COUNT(*) FROM seed_applications;')"
expect "re-run: v1 rows unchanged" "SELECT COUNT(*) FROM seed_applications_v1;" "$(sqlite3 "$DB.pre-rerun" 'SELECT COUNT(*) FROM seed_applications_v1;')"
q "DROP TABLE IF EXISTS seed_applications_new; DROP TABLE IF EXISTS partner_enquiries_new;" >/dev/null  # throwaway DB only

# Rollback (runbook section 回退)
q "ALTER TABLE seed_applications RENAME TO seed_applications_0003; ALTER TABLE seed_applications_v1 RENAME TO seed_applications;
   ALTER TABLE partner_enquiries RENAME TO partner_enquiries_0003; ALTER TABLE partner_enquiries_v1 RENAME TO partner_enquiries;" >/dev/null
rejects "after rollback: zh-hans rejected again (old CHECK back)" "$OLD_SEED ('zh-hans','N','rb@x.co','other','ios',NULL,'t','seed-v1');"
expect "after rollback: old code insert ok" "$OLD_SEED ('en','RB','rb2@x.co','th','ios',NULL,'t','seed-v1') ON CONFLICT(email) DO NOTHING; SELECT changes();" "1"
expect "after rollback: rows since 0003 still kept aside" "SELECT COUNT(*) > 0 FROM seed_applications_0003 WHERE locale='zh-hans';" "1"
# Runbook 回退 R4: copy back rows that arrived after 0003 and fit the old checks; the rest stay in *_0003
before_rb="$(q 'SELECT COUNT(*) FROM seed_applications;')"
fit="$(q "SELECT COUNT(*) FROM seed_applications_0003 WHERE email NOT IN (SELECT email FROM seed_applications) AND locale IN ('en','th','vi','id') AND country IN ('bn','kh','id','la','my','mm','ph','sg','th','tl','vn','other');")"
out="$(q "INSERT INTO seed_applications (created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version)
  SELECT created_at,locale,name,email,country,phone_os,interests,consent_at,consent_version FROM seed_applications_0003
  WHERE email NOT IN (SELECT email FROM seed_applications) AND locale IN ('en','th','vi','id') AND country IN ('bn','kh','id','la','my','mm','ph','sg','th','tl','vn','other');")"
[ -z "$out" ] && ok "rollback copy-back runs clean" || bad "rollback copy-back: $out"
expect "rollback copy-back adds exactly the rows that fit" "SELECT COUNT(*) - $before_rb FROM seed_applications;" "$fit"

echo "---- $pass ✓ / $fail ✗  (db: $DB)"
[ "$fail" -eq 0 ]
