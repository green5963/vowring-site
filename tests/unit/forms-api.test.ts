import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestPost as seed } from '../../functions/api/seed';
import { onRequestPost as partners } from '../../functions/api/partners';

function fakeDb() {
  const emails = new Set<string>();
  return {
    emails,
    prepare: () => ({
      bind: (...v: unknown[]) => ({
        run: async () => {
          const email = String(v[2]);
          if (emails.has(email)) return { meta: { changes: 0 } };
          emails.add(email);
          return { meta: { changes: 1 } };
        },
      }),
    }),
  };
}
const seedBody = { locale: 'en', name: 'A', email: ' Foo@Example.com ', country: 'th', phoneOs: 'ios', interests: ['sleep'], consent: true, turnstileToken: 't' };
const partnerBody = { locale: 'en', name: 'A', email: 'foo@example.com', organisation: 'Org', partnerType: 'media', country: 'sg', message: 'hi', consent: true, turnstileToken: 't' };
const post = (b: unknown) => new Request('https://x/api', { method: 'POST', body: JSON.stringify(b) });
const mockTurnstile = (success: boolean) =>
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success })));
afterEach(() => vi.unstubAllGlobals());

function capturingDb() {
  const calls: { sql: string; v: unknown[] }[] = [];
  return { calls, prepare: (sql: string) => ({ bind: (...v: unknown[]) => ({ run: async () => { calls.push({ sql, v }); return { meta: { changes: 1 } }; } }) }) };
}

describe('consent_version (P0-14 0002)', () => {
  it('seed writes seed-v1 as the last column, matching the SQL placeholders', async () => {
    mockTurnstile(true);
    const db = capturingDb();
    await seed({ request: post({ ...seedBody, consentVersion: 'evil' }), env: { DB: db, TURNSTILE_SECRET: 's' } });
    const { sql, v } = db.calls[0];
    expect(sql).toContain('consent_version');
    expect(v.at(-1)).toBe('seed-v1');
    expect(v).not.toContain('evil');
    expect((sql.match(/\?/g) ?? []).length).toBe(v.length);
  });
  it('partners writes partners-v1 as the last column, matching the SQL placeholders', async () => {
    mockTurnstile(true);
    const db = capturingDb();
    await partners({ request: post(partnerBody), env: { DB: db, TURNSTILE_SECRET: 's' } });
    const { sql, v } = db.calls[0];
    expect(sql).toContain('consent_version');
    expect(v.at(-1)).toBe('partners-v1');
    expect((sql.match(/\?/g) ?? []).length).toBe(v.length);
  });
});

describe('forms API', () => {
  it('S4: duplicate email gets a byte-identical response and no second record', async () => {
    mockTurnstile(true);
    const db = fakeDb();
    const env = { DB: db, TURNSTILE_SECRET: 's' };
    const a = await seed({ request: post(seedBody), env });
    const b = await seed({ request: post({ ...seedBody, email: 'foo@example.com' }), env });
    expect(db.emails.size).toBe(1);
    expect(b.status).toBe(a.status);
    expect(await b.text()).toBe(await a.text());
    expect([...b.headers]).toEqual([...a.headers]);
  });
  it('S4: the two forms dedupe independently', async () => {
    mockTurnstile(true);
    const s = fakeDb(); const p = fakeDb();
    await seed({ request: post(seedBody), env: { DB: s, TURNSTILE_SECRET: 's' } });
    const r = await partners({ request: post(partnerBody), env: { DB: p, TURNSTILE_SECRET: 's' } });
    expect(r.status).toBe(200);
    expect(p.emails.size).toBe(1);
  });
  it('rejects invalid input with field names', async () => {
    mockTurnstile(true);
    const r = await seed({ request: post({ ...seedBody, email: 'nope', consent: false }), env: { DB: fakeDb(), TURNSTILE_SECRET: 's' } });
    expect(r.status).toBe(400);
    expect((await r.json() as { fields: string[] }).fields).toEqual(['email', 'consent']);
  });
  it('rejects a failed Turnstile check without storing', async () => {
    mockTurnstile(false);
    const db = fakeDb();
    const r = await partners({ request: post(partnerBody), env: { DB: db, TURNSTILE_SECRET: 's' } });
    expect(r.status).toBe(403);
    expect(db.emails.size).toBe(0);
  });
  it('returns a distinguishable server error when the database throws', async () => {
    mockTurnstile(true);
    const db = { prepare: () => ({ bind: () => ({ run: async () => { throw new Error('boom'); } }) }) };
    const r = await seed({ request: post(seedBody), env: { DB: db, TURNSTILE_SECRET: 's' } });
    expect(r.status).toBe(500);
    expect(await r.json()).toEqual({ ok: false, error: 'server' });
  });
});
